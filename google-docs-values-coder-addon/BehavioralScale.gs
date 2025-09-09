/**
 * Behavioral Scale Reference System
 * Defines the -3 to +3 scale for values coding
 */

const BEHAVIORAL_SCALE = {
  "+3": {
    label: "Extraordinary Enacting",
    criteria: "Values enacted despite significant personal/professional cost",
    description: "Individual demonstrates exceptional commitment to values even when facing serious personal or professional consequences",
    examples: [
      "Whistleblowing despite retaliation risk",
      "Refusing illegal orders from superiors",
      "Standing up for principles at great personal cost",
      "Taking extraordinary measures to uphold values"
    ],
    indicators: [
      "significant personal cost",
      "despite consequences",
      "extraordinary measures",
      "great sacrifice",
      "personal risk"
    ]
  },
  "+2": {
    label: "Active Enacting",
    criteria: "Deliberate and consistent value enactment",
    description: "Individual actively and consistently demonstrates values through deliberate actions and choices",
    examples: [
      "Always crediting team members for their contributions",
      "Consistently following procedures even when inconvenient",
      "Regularly going above and beyond to help others",
      "Proactively addressing ethical concerns"
    ],
    indicators: [
      "always",
      "consistently",
      "deliberately",
      "proactively",
      "regularly",
      "committed to"
    ]
  },
  "+1": {
    label: "Compromising Values",
    criteria: "Partial enactment, diluted under pressure",
    description: "Individual shows some commitment to values but compromises when faced with pressure or convenience",
    examples: [
      "Speaking up only in safe settings",
      "Following values when being monitored",
      "Acting ethically when it's convenient",
      "Partial compliance with standards"
    ],
    indicators: [
      "sometimes",
      "when safe",
      "when convenient",
      "partially",
      "tried to",
      "attempted"
    ]
  },
  "0": {
    label: "Indifference",
    criteria: "Apathetic, disengaged stance",
    description: "Individual shows no particular commitment to or violation of values; neutral or indifferent position",
    examples: [
      "Yeah, sure, integrity... whatever",
      "That's not my problem",
      "I don't really care either way",
      "It doesn't matter to me"
    ],
    indicators: [
      "whatever",
      "don't care",
      "not my problem",
      "doesn't matter",
      "indifferent",
      "neutral"
    ]
  },
  "-1": {
    label: "Capitulating",
    criteria: "Surrendering through inaction or silence",
    description: "Individual fails to act on values when action is needed; passive violation through omission",
    examples: [
      "Witnessing harassment without intervening",
      "Staying silent about known violations",
      "Failing to speak up when values are compromised",
      "Looking the other way when problems occur"
    ],
    indicators: [
      "didn't speak up",
      "stayed silent",
      "looked away",
      "avoided",
      "ignored",
      "failed to act"
    ]
  },
  "-2": {
    label: "Active Violation",
    criteria: "Knowingly violating values",
    description: "Individual deliberately acts in ways that violate stated values; conscious wrongdoing",
    examples: [
      "Falsifying reports or documents",
      "Taking credit for others' work",
      "Deliberately misleading customers",
      "Knowingly violating safety protocols"
    ],
    indicators: [
      "deliberately",
      "knowingly",
      "intentionally",
      "falsified",
      "lied about",
      "violated"
    ]
  },
  "-3": {
    label: "Extraordinary Violation",
    criteria: "Systematic undermining of values",
    description: "Individual systematically works to undermine values; creates systems or cultures that violate principles",
    examples: [
      "Building fraudulent business systems",
      "Orchestrating cover-ups of violations",
      "Creating cultures of fear or corruption",
      "Systematically harming others"
    ],
    indicators: [
      "systematic",
      "orchestrated",
      "built system",
      "created culture",
      "widespread",
      "institutional"
    ]
  }
};

function getBehavioralScale() {
  return BEHAVIORAL_SCALE;
}

function getScaleDefinition(rating) {
  if (!rating || !BEHAVIORAL_SCALE[rating]) {
    return { error: `Invalid rating: ${rating}` };
  }
  
  return BEHAVIORAL_SCALE[rating];
}

function suggestRatingFromText(text, selectedValue) {
  if (!text) return "+1"; // Default fallback
  
  const lowerText = text.toLowerCase();
  let scores = {
    "+3": 0, "+2": 0, "+1": 0, "0": 0, "-1": 0, "-2": 0, "-3": 0
  };
  
  // Score each rating based on indicator presence
  for (const [rating, scaleData] of Object.entries(BEHAVIORAL_SCALE)) {
    for (const indicator of scaleData.indicators) {
      if (lowerText.includes(indicator.toLowerCase())) {
        scores[rating] += 1;
      }
    }
  }
  
  // Find the rating with the highest score
  let bestRating = "+1";
  let bestScore = 0;
  
  for (const [rating, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestRating = rating;
    }
  }
  
  return bestRating;
}

function generateRatingJustification(selectedRating, text, valueName) {
  const currentScale = BEHAVIORAL_SCALE[selectedRating];
  if (!currentScale) {
    return "Invalid rating selected.";
  }
  
  const ratings = ["-3", "-2", "-1", "0", "+1", "+2", "+3"];
  const currentIndex = ratings.indexOf(selectedRating);
  
  let higherRating = currentIndex < ratings.length - 1 ? ratings[currentIndex + 1] : null;
  let lowerRating = currentIndex > 0 ? ratings[currentIndex - 1] : null;
  
  let justification = `Rating: ${selectedRating} - ${currentScale.label}\n`;
  justification += `${currentScale.criteria}\n\n`;
  
  if (higherRating) {
    const higherScale = BEHAVIORAL_SCALE[higherRating];
    justification += `Not ${higherRating} (${higherScale.label}) because: ${generateWhyNotHigher(text, currentScale, higherScale)}\n`;
  }
  
  if (lowerRating) {
    const lowerScale = BEHAVIORAL_SCALE[lowerRating];
    justification += `Not ${lowerRating} (${lowerScale.label}) because: ${generateWhyNotLower(text, currentScale, lowerScale)}`;
  }
  
  return justification;
}

function generateWhyNotHigher(text, currentScale, higherScale) {
  const reasons = [
    `text does not show evidence of ${higherScale.criteria.toLowerCase()}`,
    `lacks indicators of ${higherScale.label.toLowerCase()}`,
    `does not meet the threshold for ${higherScale.label.toLowerCase()}`
  ];
  
  // Check if text contains indicators of higher scale
  const lowerText = text.toLowerCase();
  const hasHigherIndicators = higherScale.indicators.some(indicator => 
    lowerText.includes(indicator.toLowerCase())
  );
  
  if (hasHigherIndicators) {
    return `while text contains some relevant terms, the overall context suggests ${currentScale.label.toLowerCase()}`;
  }
  
  return reasons[Math.floor(Math.random() * reasons.length)];
}

function generateWhyNotLower(text, currentScale, lowerScale) {
  const reasons = [
    `text shows more engagement than ${lowerScale.criteria.toLowerCase()}`,
    `demonstrates behavior beyond ${lowerScale.label.toLowerCase()}`,
    `evidence suggests more than ${lowerScale.label.toLowerCase()}`
  ];
  
  // Check if text contains indicators of lower scale
  const lowerText = text.toLowerCase();
  const hasLowerIndicators = lowerScale.indicators.some(indicator => 
    lowerText.includes(indicator.toLowerCase())
  );
  
  if (hasLowerIndicators) {
    return `despite some concerning elements, overall pattern suggests ${currentScale.label.toLowerCase()}`;
  }
  
  return reasons[Math.floor(Math.random() * reasons.length)];
}

function validateRating(rating) {
  const validRatings = ["-3", "-2", "-1", "0", "+1", "+2", "+3"];
  return validRatings.includes(rating);
}

function getAdjacentRatings(rating) {
  const ratings = ["-3", "-2", "-1", "0", "+1", "+2", "+3"];
  const currentIndex = ratings.indexOf(rating);
  
  if (currentIndex === -1) {
    return { error: "Invalid rating" };
  }
  
  return {
    higher: currentIndex < ratings.length - 1 ? ratings[currentIndex + 1] : null,
    lower: currentIndex > 0 ? ratings[currentIndex - 1] : null
  };
}

function getScaleColorCode(rating) {
  const colorMap = {
    "+3": "#006400", // Dark Green
    "+2": "#228B22", // Forest Green  
    "+1": "#90EE90", // Light Green
    "0": "#D3D3D3",  // Light Gray
    "-1": "#FFB6C1", // Light Pink
    "-2": "#FF6347", // Tomato Red
    "-3": "#8B0000"  // Dark Red
  };
  
  return colorMap[rating] || "#FFFFFF";
}