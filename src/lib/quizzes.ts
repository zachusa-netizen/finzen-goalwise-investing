export type Quiz = {
  slug: string;
  title: string;
  blurb: string;
  questions: { q: string; options: string[] }[]; // option index = score
  bands: { upTo: number; label: string; text: string; tips: string[] }[];
  disclaimer: string;
};

const risk3 = (q: string, a: string, b: string, c: string) => ({ q, options: [a, b, c] });
const health = (q: string) => ({ q, options: ["Not yet", "Partly", "Yes"] });

export const QUIZZES: Quiz[] = [
  {
    slug: "risk-profile",
    title: "Risk Profile Questionnaire",
    blurb: "Ten questions for an indicative view of how you relate to investment risk.",
    questions: [
      risk3(
        "When do you expect to need most of this money?",
        "Within 3 years",
        "In 3 to 7 years",
        "After 7 years or more",
      ),
      risk3("How stable is your income?", "Irregular", "Fairly stable", "Very stable"),
      risk3(
        "If your investment fell 20% in a year, you would most likely...",
        "Withdraw everything",
        "Wait and watch",
        "Continue or add more",
      ),
      risk3(
        "How much investing experience do you have with market-linked products?",
        "None",
        "A few years",
        "Many years",
      ),
      risk3(
        "How many months of expenses do you hold as an emergency fund?",
        "Less than 3",
        "3 to 6",
        "More than 6",
      ),
      risk3(
        "What share of your income goes to EMIs?",
        "More than 40%",
        "20% to 40%",
        "Less than 20%",
      ),
      risk3(
        "Which matters more to you?",
        "Protecting what I have",
        "A balance of both",
        "Growth over the long term",
      ),
      risk3("How many people depend on your income?", "Three or more", "One or two", "None"),
      risk3(
        "How do you feel about year-to-year ups and downs?",
        "Very uncomfortable",
        "Somewhat comfortable",
        "Comfortable",
      ),
      risk3("How old are you?", "Above 55", "36 to 55", "35 or below"),
    ],
    bands: [
      {
        upTo: 6,
        label: "Conservative",
        text: "Your answers suggest stability matters most to you. In general education material, such investors are described as holding a larger share of debt-oriented categories and a smaller share of equity-oriented categories.",
        tips: [
          "Keep an emergency fund before investing",
          "Match each investment to the time you will need the money",
        ],
      },
      {
        upTo: 13,
        label: "Moderate",
        text: "Your answers suggest you accept some ups and downs for long-term goals. In general education material, such investors are described as holding a mix of equity-oriented, hybrid and debt-oriented categories.",
        tips: [
          "Review your mix once a year",
          "Keep short-term money away from equity-oriented categories",
        ],
      },
      {
        upTo: 20,
        label: "Aggressive",
        text: "Your answers suggest you are comfortable with market swings over long periods. In general education material, such investors are described as holding a larger share of equity-oriented categories for goals many years away.",
        tips: [
          "Higher risk also means the value can fall sharply",
          "Stay diversified across categories",
        ],
      },
    ],
    disclaimer:
      "This profile is indicative and for education only. It is not investment advice or a recommendation of any scheme. Your actual risk profile is assessed during onboarding.",
  },
  {
    slug: "financial-health-score",
    title: "Financial Health Score",
    blurb: "Nine quick questions, a score, and a few habits to work on.",
    questions: [
      health("Do you spend less than you earn every month?"),
      health("Do you have an emergency fund of at least six months of expenses?"),
      health("Do you have adequate health insurance for your family?"),
      health("Do you have term life cover if others depend on your income?"),
      health("Are your EMIs below 40% of your income?"),
      health("Do you invest regularly towards named goals?"),
      health("Have you started investing for retirement?"),
      health("Are nominees updated on your investments and bank accounts?"),
      health("Do you review your finances at least once a year?"),
    ],
    bands: [
      {
        upTo: 6,
        label: "Getting started",
        text: "There are a few basics to put in place first.",
        tips: [
          "Track spending for a month",
          "Start an emergency fund",
          "Check your health and life cover",
        ],
      },
      {
        upTo: 13,
        label: "On the way",
        text: "You have several good habits. A few gaps remain.",
        tips: [
          "Name your goals and attach a time to each",
          "Update nominees everywhere",
          "Set a yearly review date",
        ],
      },
      {
        upTo: 18,
        label: "In good shape",
        text: "Most of the basics are in place.",
        tips: ["Keep reviewing once a year", "Revisit goals when life changes"],
      },
    ],
    disclaimer: "This score is a general education tool, not a financial assessment or advice.",
  },
  {
    slug: "investor-personality",
    title: "Investor Personality Quiz",
    blurb: "Eight everyday questions that show how you tend to behave with money and markets.",
    questions: [
      risk3(
        "Markets fall sharply in a week. What do you do first?",
        "Check my investments several times a day",
        "Read about what happened, then wait",
        "Carry on with my plan as before",
      ),
      risk3(
        "A friend talks about an investment that did very well for them. You...",
        "Feel I am missing out and want to join",
        "Ask questions before deciding",
        "Check whether it fits my own goals and time frame",
      ),
      risk3(
        "How do you decide how much to invest each month?",
        "Whatever is left at the end of the month",
        "A rough amount I try to keep to",
        "A fixed amount set aside on a fixed date",
      ),
      risk3(
        "How often do you look at the value of your investments?",
        "Daily or weekly",
        "Monthly",
        "A few times a year, at review time",
      ),
      risk3(
        "When you read a scheme document, you...",
        "Skip it",
        "Read the summary",
        "Read the risk factors and costs before investing",
      ),
      risk3(
        "Your investments are for...",
        "No particular purpose yet",
        "One or two broad goals",
        "Named goals, each with an amount and a date",
      ),
      risk3(
        "After a year when an investment fell in value, you would...",
        "Stop investing in it",
        "Pause and think it over",
        "Review it against my goal and time frame",
      ),
      risk3(
        "When your income rises, you usually...",
        "Spend the increase",
        "Save part of it now and then",
        "Raise my monthly investment",
      ),
    ],
    bands: [
      {
        upTo: 5,
        label: "The Reactor",
        text: "Your answers suggest that news and other people's experiences shape many of your money decisions. Investor education material often notes that decisions made in a hurry are the hardest to stick with.",
        tips: [
          "Write down the goal and time frame for each investment",
          "Decide in advance how often you will check values",
          "Read the scheme documents before acting on a tip",
        ],
      },
      {
        upTo: 11,
        label: "The Balancer",
        text: "Your answers suggest you think before acting, though your routine is not fixed yet. A few simple habits can make investing calmer.",
        tips: [
          "Fix a date and an amount for monthly investing",
          "Attach an amount and a date to each goal",
          "Set one review date a year",
        ],
      },
      {
        upTo: 16,
        label: "The Planner",
        text: "Your answers suggest you invest by routine and tie your money to goals. Market-linked investments can still fall in value, so periodic reviews remain useful.",
        tips: [
          "Revisit your goals when life changes",
          "Keep nominees and contact details up to date",
        ],
      },
    ],
    disclaimer:
      "This quiz describes general money habits for education only. It is not a risk assessment, investment advice or a recommendation of any scheme.",
  },
];

export const findQuiz = (slug: string) => QUIZZES.find((q) => q.slug === slug);
