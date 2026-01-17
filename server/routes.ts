import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { authStorage } from "./replit_integrations/auth/storage";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { db } from "./db";
import { sql } from "drizzle-orm";

function calculatePrice(data: any) {
  const { 
    baseRate, 
    estimatedHours, 
    safetyMargin,
    urgency,
    clientType,
    experienceLevel,
    scopeClarity 
  } = data;

  // Base calculation
  let total = (baseRate * estimatedHours) * (1 + safetyMargin / 100);

  // Multipliers
  const urgencyMultipliers: Record<string, number> = { high: 1.25, medium: 1.1, low: 1.0 };
  const clientMultipliers: Record<string, number> = { corporate: 1.3, startup: 1.15, nonprofit: 0.9, personal: 1.0 };
  const expMultipliers: Record<string, number> = { senior: 1.5, mid: 1.2, junior: 1.0 };

  total *= urgencyMultipliers[urgency] || 1.0;
  total *= clientMultipliers[clientType] || 1.0;
  total *= expMultipliers[experienceLevel] || 1.0;

  // Scope buffer: Unclear scope adds cost
  const scopeBuffer = (100 - scopeClarity) * 0.005; 
  total *= (1 + scopeBuffer);

  const targetPrice = Math.round(total);
  
  // Walk-away: 15% lower than target (the absolute minimum)
  const walkAwayPrice = Math.round(targetPrice * 0.85);
  
  // Stretch: 20% higher than target (for premium or high urgency)
  const stretchPrice = Math.round(targetPrice * 1.2);
  
  return {
    recommendedPrice: targetPrice,
    confidenceLow: walkAwayPrice, // Reusing confidenceLow as Walk-Away
    confidenceHigh: stretchPrice  // Reusing confidenceHigh as Stretch
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Project Routes
  app.get(api.projects.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const projects = await storage.getProjects(userId);
    res.json(projects);
  });

  app.get(api.projects.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const project = await storage.getProject(Number(req.params.id));
    
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    
    if (project.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json(project);
  });

  app.post(api.projects.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const userId = req.user.claims.sub;
      
      const { recommendedPrice, confidenceLow, confidenceHigh } = calculatePrice(input);

      const project = await storage.createProject({
        ...input,
        userId,
        recommendedPrice,
        confidenceLow,
        confidenceHigh
      });
      
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const project = await storage.getProject(Number(req.params.id));

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await storage.deleteProject(Number(req.params.id));
    res.sendStatus(204);
  });

  // Update project outcome
  app.patch('/api/projects/:id/outcome', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const project = await storage.getProject(Number(req.params.id));

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { outcome, finalPrice } = req.body;
      if (!['pending', 'won', 'lost'].includes(outcome)) {
        return res.status(400).json({ message: "Invalid outcome" });
      }

      const updated = await storage.updateProjectOutcome(Number(req.params.id), {
        outcome,
        finalPrice: finalPrice || null
      });

      res.json(updated);
    } catch (err) {
      console.error('Update outcome error:', err);
      res.status(500).json({ message: "Failed to update outcome" });
    }
  });

  // Update project tags
  app.patch('/api/projects/:id/tags', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const project = await storage.getProject(Number(req.params.id));

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      if (project.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { tags } = req.body;
      if (!Array.isArray(tags)) {
        return res.status(400).json({ message: "Tags must be an array" });
      }

      const updated = await storage.updateProjectTags(Number(req.params.id), tags);
      res.json(updated);
    } catch (err) {
      console.error('Update tags error:', err);
      res.status(500).json({ message: "Failed to update tags" });
    }
  });

  // Analytics endpoint for pricing stats
  app.get('/api/analytics/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getProjects(userId);

      if (projects.length === 0) {
        return res.json({
          avgPrice: 0,
          highestPrice: 0,
          lowestPrice: 0,
          totalProjects: 0,
          winRate: 0,
          priceGrowth: 0,
          projectsByTag: {},
          winRateByPriceRange: {}
        });
      }

      const prices = projects.map(p => p.recommendedPrice);
      const avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
      const highestPrice = Math.max(...prices);
      const lowestPrice = Math.min(...prices);

      // Calculate price growth: compare first 3 months avg to last 3 months avg
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      
      const recentProjects = projects.filter(p => p.createdAt && new Date(p.createdAt) >= threeMonthsAgo);
      const olderProjects = projects.filter(p => p.createdAt && new Date(p.createdAt) < threeMonthsAgo);
      
      let priceGrowth = 0;
      if (olderProjects.length > 0 && recentProjects.length > 0) {
        const oldAvg = olderProjects.reduce((a, b) => a + b.recommendedPrice, 0) / olderProjects.length;
        const newAvg = recentProjects.reduce((a, b) => a + b.recommendedPrice, 0) / recentProjects.length;
        priceGrowth = Math.round(((newAvg - oldAvg) / oldAvg) * 100);
      }

      // Win rate
      const decidedProjects = projects.filter(p => p.outcome === 'won' || p.outcome === 'lost');
      const wonProjects = projects.filter(p => p.outcome === 'won');
      const winRate = decidedProjects.length > 0 
        ? Math.round((wonProjects.length / decidedProjects.length) * 100)
        : 0;

      // Projects by tag
      const projectsByTag: Record<string, { count: number, avgPrice: number }> = {};
      projects.forEach(p => {
        (p.tags || []).forEach((tag: string) => {
          if (!projectsByTag[tag]) {
            projectsByTag[tag] = { count: 0, avgPrice: 0 };
          }
          projectsByTag[tag].count++;
        });
      });
      Object.keys(projectsByTag).forEach(tag => {
        const tagProjects = projects.filter(p => (p.tags || []).includes(tag));
        projectsByTag[tag].avgPrice = Math.round(
          tagProjects.reduce((a, b) => a + b.recommendedPrice, 0) / tagProjects.length
        );
      });

      // Win rate by price range
      const priceRanges = [
        { label: '$0-$1k', min: 0, max: 1000 },
        { label: '$1k-$3k', min: 1000, max: 3000 },
        { label: '$3k-$5k', min: 3000, max: 5000 },
        { label: '$5k-$10k', min: 5000, max: 10000 },
        { label: '$10k+', min: 10000, max: Infinity }
      ];
      
      const winRateByPriceRange: Record<string, { total: number, won: number, rate: number }> = {};
      priceRanges.forEach(range => {
        const rangeProjects = decidedProjects.filter(
          p => p.recommendedPrice >= range.min && p.recommendedPrice < range.max
        );
        const rangeWon = rangeProjects.filter(p => p.outcome === 'won');
        winRateByPriceRange[range.label] = {
          total: rangeProjects.length,
          won: rangeWon.length,
          rate: rangeProjects.length > 0 
            ? Math.round((rangeWon.length / rangeProjects.length) * 100)
            : 0
        };
      });

      res.json({
        avgPrice,
        highestPrice,
        lowestPrice,
        totalProjects: projects.length,
        winRate,
        priceGrowth,
        projectsByTag,
        winRateByPriceRange
      });
    } catch (err) {
      console.error('Analytics error:', err);
      res.status(500).json({ message: "Failed to get analytics" });
    }
  });

  // Stripe checkout endpoint for $15/month subscription with 14-day trial
  app.post('/api/checkout', async (req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      
      // Get the Margin subscription price from DB (synced from Stripe)
      const pricesResult = await db.execute(
        sql`SELECT pr.id, pr.unit_amount, p.name
            FROM stripe.prices pr 
            JOIN stripe.products p ON pr.product = p.id 
            WHERE p.name = 'Margin Pro' AND pr.active = true AND pr.type = 'recurring'
            LIMIT 1`
      );

      let priceId: string;
      
      if (pricesResult.rows.length > 0) {
        priceId = pricesResult.rows[0].id as string;
      } else {
        // Create the product and price if it doesn't exist
        const product = await stripe.products.create({
          name: 'Margin Pro',
          description: 'Margin Pro subscription - Price projects with confidence. Unlimited projects, negotiation scripts, proposal builder, and more.',
        });

        const price = await stripe.prices.create({
          product: product.id,
          unit_amount: 1500, // $15.00
          currency: 'usd',
          recurring: {
            interval: 'month',
          },
        });
        
        priceId = price.id;
      }

      const baseUrl = process.env.REPLIT_DOMAINS 
        ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}`
        : `${req.protocol}://${req.get('host')}`;
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        subscription_data: {
          trial_period_days: 14,
        },
        success_url: `${baseUrl}/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?checkout=cancelled`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error('Checkout error:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  });

  // Get Stripe publishable key for frontend
  app.get('/api/stripe/config', async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      res.status(500).json({ error: 'Stripe not configured' });
    }
  });

  // Verify checkout session
  app.get('/api/checkout/verify', async (req, res) => {
    const { session_id } = req.query;
    if (!session_id || typeof session_id !== 'string') {
      return res.status(400).json({ valid: false, error: 'Missing session_id' });
    }

    try {
      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(session_id);
      
      // For subscriptions with trial, check subscription status
      if (session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        if (subscription.status === 'trialing' || subscription.status === 'active') {
          res.json({ valid: true, status: subscription.status });
        } else {
          res.json({ valid: false, status: subscription.status });
        }
      } else if (session.payment_status === 'paid') {
        res.json({ valid: true, status: 'paid' });
      } else {
        res.json({ valid: false, status: session.payment_status });
      }
    } catch (error) {
      res.status(400).json({ valid: false, error: 'Invalid session' });
    }
  });

  return httpServer;
}
