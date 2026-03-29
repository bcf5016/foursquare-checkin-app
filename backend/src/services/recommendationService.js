const Anthropic = require('@anthropic-ai/sdk');

class RecommendationService {
  getAnthropicClient() {
    if (!this.anthropic) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
    return this.anthropic;
  }

  /**
   * Generate AI-powered recommendations based on user's check-in patterns
   */
  async generateRecommendations(venues, userProfile) {
    try {
      // Prepare venue data for AI analysis
      const venueData = venues.slice(0, 20).map(v => ({
        name: v.name,
        category: v.category,
        city: v.city,
        state: v.state,
        checkinCount: parseInt(v.checkin_count),
        lastVisit: v.last_visit_date,
        firstVisit: v.first_visit_date,
      }));

      const prompt = `You are a SASSY, witty travel and lifestyle advisor with TONS of personality analyzing a user's Foursquare check-in history. Don't hold back - be playful, slightly cheeky, and call them out on their patterns in a fun way!

Based on the following check-in data, provide 5 personalized venue recommendations. Be honest, funny, and a little bit savage while still being helpful. Use phrases like "honestly," "let's be real," "we both know," etc. Roast them gently about their habits while suggesting improvements.

Check-in History (Top 20 most visited venues):
${JSON.stringify(venueData, null, 2)}

User Profile:
- Name: ${userProfile.first_name} ${userProfile.last_name}
- Total Check-ins: ${userProfile.total_checkins}
- Unique Venues: ${userProfile.unique_venues}

Please provide exactly 5 SASSY recommendations in the following JSON format:
{
  "recommendations": [
    {
      "title": "Venue Type or Specific Recommendation",
      "description": "SASSY, witty reason why they need this - tease them about their current habits while making the suggestion",
      "category": "Category (e.g., Coffee Shop, Restaurant, Park, etc.)",
      "reasoning": "Call them out playfully on their patterns while explaining why this fits - use humor!"
    }
  ],
  "summary": "A SASSY 2-3 sentence roast of their preferences and patterns - be funny and a bit cheeky!"
}

Be HILARIOUS and SAVAGE (but nice) about:
1. Their obsession with certain venue types (call it out!)
2. Their lack of variety (if applicable - "we see you going to the same 3 places")
3. Their geographic comfort zone ("never leaving your neighborhood, huh?")
4. Being a creature of habit vs exploring
5. Any funny patterns you notice

Use phrases like "honestly," "let's be real," "clearly," "we both know," "time to admit," etc. Make it FUN!

Respond ONLY with valid JSON, no additional text.`;

      const anthropic = this.getAnthropicClient();
      const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: prompt,
        }],
      });

      const responseText = message.content[0].text;
      const recommendations = JSON.parse(responseText);

      return {
        recommendations: recommendations.recommendations,
        summary: recommendations.summary,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw new Error('Failed to generate recommendations');
    }
  }

  /**
   * Generate location-specific AI recommendations for a venue
   */
  async generateLocationRecommendations(venue, checkins, nearbyVenues, userProfile) {
    try {
      // Prepare venue-specific data
      const venueData = {
        name: venue.name,
        category: venue.category,
        city: venue.city,
        state: venue.state,
        totalVisits: checkins.length,
        firstVisit: checkins[checkins.length - 1]?.checkin_date,
        lastVisit: checkins[0]?.checkin_date,
        recentShouts: checkins.slice(0, 5).map(c => c.shout).filter(Boolean),
      };

      const nearbyData = nearbyVenues.slice(0, 10).map(v => ({
        name: v.name,
        category: v.category,
        distance: v.distance,
        visitCount: parseInt(v.checkin_count),
      }));

      const prompt = `You are a SASSY local expert with MAJOR opinions analyzing a user's obsession with a specific location. Be witty, playful, and don't be afraid to tease them about their loyalty (or lack thereof) to this place!

Current Location:
${JSON.stringify(venueData, null, 2)}

Nearby Places User Has Visited:
${JSON.stringify(nearbyData, null, 2)}

User Profile:
- Name: ${userProfile.first_name} ${userProfile.last_name}
- Total Check-ins at this venue: ${checkins.length}
${venueData.recentShouts.length > 0 ? `- Recent comments: ${venueData.recentShouts.join('; ')}` : ''}

Based on this specific location and their patterns, be SASSY and provide:

1. **Visit Pattern Insights**: Roast their behavior at THIS specific venue in a playful way (call out their loyalty or habits, tease them about frequency)
2. **Area Recommendations**: Suggest 3-5 similar or complementary venues nearby with SASS - be like "okay but ACTUALLY try this place" or "you NEED to branch out"
3. **Local Insights**: Make witty observations about their neighborhood preferences

Be FUNNY and SASSY in your analysis! Format your response as JSON:
{
  "insights": {
    "visitPattern": "SASSY take on their behavior here - tease them about being a regular or a one-timer",
    "areaPreferences": "Witty observations about their choices in this area - call out patterns playfully",
    "loyalty": "Funny assessment of their relationship with this place - are they obsessed? Ghosting it? Casual?"
  },
  "recommendations": [
    {
      "title": "Venue Type or Name",
      "description": "SASSY pitch for why they need to try this nearby spot - be funny and persuasive",
      "category": "Category",
      "reasoning": "Playful connection to their patterns here - use humor and call-outs"
    }
  ],
  "summary": "2-3 sentence WITTY overview roasting their connection to THIS place - be cheeky!"
}

Focus on THIS location but make it ENTERTAINING! Use humor like "okay but seriously," "time to branch out," "we see you here every week," etc.

Provide exactly 3-5 nearby recommendations.

Respond ONLY with valid JSON, no additional text.`;

      const anthropic = this.getAnthropicClient();
      const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: prompt,
        }],
      });

      const responseText = message.content[0].text;
      const recommendations = JSON.parse(responseText);

      return {
        insights: recommendations.insights,
        recommendations: recommendations.recommendations,
        summary: recommendations.summary,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating location recommendations:', error);
      throw new Error('Failed to generate location recommendations');
    }
  }

  /**
   * Generate category-specific AI insights
   */
  async generateCategoryInsights(category, venues, checkins, userProfile) {
    try {
      // Prepare category data
      const venueData = venues.map(v => ({
        name: v.name,
        city: v.city,
        state: v.state,
        visitCount: parseInt(v.checkin_count),
        firstVisit: v.first_visit_date,
        lastVisit: v.last_visit_date,
      }));

      // Extract cities and time patterns
      const cities = {};
      const years = {};
      checkins.forEach(checkin => {
        const venue = venues.find(v => v.id === checkin.venue_id);
        if (venue && venue.city) {
          cities[venue.city] = (cities[venue.city] || 0) + 1;
        }
        const year = new Date(checkin.checkin_date).getFullYear();
        years[year] = (years[year] || 0) + 1;
      });

      const prompt = `You are a SASSY data analyst with ZERO CHILL specializing in calling people out on their location patterns. Be witty, playful, and hilariously honest about their habits!

Category: ${category}
Total Venues: ${venues.length}
Total Check-ins: ${checkins.length}

Venues in this category:
${JSON.stringify(venueData.slice(0, 20), null, 2)}

Geographic distribution:
${JSON.stringify(cities, null, 2)}

User Profile:
- Name: ${userProfile.first_name} ${userProfile.last_name}

Analyze this user's behavior with "${category}" venues and provide SASSY insights in JSON format:

{
  "summary": "2-3 sentence SASSY overview calling out their relationship with this category - be playful and witty!",
  "insights": {
    "frequency": "SASSY analysis of how often they visit - use phrases like 'obsessed much?' or 'clearly has a type'",
    "geographic": "Witty observations about WHERE they go - call out if they're basic or adventurous",
    "favorites": "Roast their top picks in a fun way while acknowledging why they keep going back",
    "trends": "Be cheeky about any patterns - 'we see you', 'that's interesting', etc."
  },
  "statistics": {
    "totalVisits": ${checkins.length},
    "uniqueVenues": ${venues.length},
    "averageVisitsPerVenue": ${(checkins.length / venues.length).toFixed(1)},
    "topCity": "City with most visits"
  },
  "recommendations": [
    {
      "title": "Sassy recommendation title",
      "description": "WITTY suggestion with attitude - use phrases like 'honestly you should', 'time to level up', 'let's be real', etc."
    }
  ]
}

Be HILARIOUS, SASSY, and WITTY while still being helpful! Use humor, playful roasting, and personality. Make them laugh while giving real insights. Reference actual data points but with SASS.

Respond ONLY with valid JSON, no additional text.`;

      const anthropic = this.getAnthropicClient();
      const message = await anthropic.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: prompt,
        }],
      });

      const responseText = message.content[0].text;
      const analysis = JSON.parse(responseText);

      return {
        category,
        ...analysis,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating category insights:', error);
      throw new Error('Failed to generate category insights');
    }
  }

  /**
   * Get quick insights about user's check-in patterns
   */
  analyzePatterns(venues) {
    const categories = {};
    const cities = {};
    let totalCheckins = 0;

    venues.forEach(venue => {
      const count = parseInt(venue.checkin_count);
      totalCheckins += count;

      if (venue.category) {
        categories[venue.category] = (categories[venue.category] || 0) + count;
      }

      if (venue.city) {
        cities[venue.city] = (cities[venue.city] || 0) + count;
      }
    });

    const topCategories = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }));

    const topCities = Object.entries(cities)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([city, count]) => ({ city, count }));

    return {
      totalCheckins,
      uniqueVenues: venues.length,
      topCategories,
      topCities,
    };
  }
}

module.exports = new RecommendationService();
