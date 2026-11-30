// =====================================================
//  PORTFOLIO DATA — edit this file to update the site
//  Add a project: copy one { ... } block in PROJECTS and change it.
//  status: "github"   = public repo (fill in repo)
//          "progress" = still being reworked
//          "soon"     = repo coming soon
//          "internal" = company work, not public
//  viz: thumbnail drawing (sentiment, rmse, dashboard, demand, roc, mape, drivers, stock)
//  To add an award or activity, add a block to ACTIVITIES below.
// =====================================================

const PROJECTS = [
  {
    title: "Gojek App Review Sentiment",
    viz: "sentiment",
    category: "NLP",
    period: "Nov 2026",
    desc: "Labelled 65K Indonesian Play Store reviews with a domain-adjusted lexicon, then compared TF-IDF + Linear SVM with a fine-tuned IndoBERTweet.",
    metrics: [
      { value: "0.858", label: "macro-F1 (IndoBERTweet)" },
      { value: "0.46", label: "label–rating κ (from 0.32)" },
      { value: "65,535", label: "reviews" }
    ],
    tags: ["Python", "IndoBERTweet", "scikit-learn", "NLP"],
    status: "github",
    repo: "https://github.com/adinrizkii/gojek-review-sentiment",
    colors: ["#00AA13", "#9be15d"]
  },
  {
    title: "Türkiye Gross Reserves Volatility",
    viz: "rmse",
    category: "Time Series",
    period: "2026",
    desc: "Compared 16 ARIMA, GARCH, deep-learning and hybrid models with rolling-origin evaluation, DM tests and a Model Confidence Set, then simulated a 2026 Reserves-at-Risk fan chart.",
    metrics: [
      { value: "−23%", label: "RMSE vs random walk (12 m)" },
      { value: "16", label: "models compared" },
      { value: "5,000", label: "simulated paths" }
    ],
    tags: ["ARIMA", "GARCH", "LSTM", "statsmodels"],
    status: "github",
    repo: "https://github.com/adinrizkii/turkiye-reserves-volatility",
    colors: ["#E30A17", "#ffb4a2"]
  },
  {
    title: "META Stock Forecasting",
    viz: "stock",
    category: "Time Series",
    period: "Nov 2025 – now",
    desc: "Leakage-free rebuild of an earlier forecast that only matched a random walk. Six models and walk-forward tests showed no significant edge; conformal intervals gave sharper uncertainty.",
    metrics: [
      { value: "0.9945", label: "best Theil U2 (GRU)" },
      { value: "94.8%", label: "interval coverage" },
      { value: "37%", label: "narrower intervals" }
    ],
    tags: ["Python", "GRU", "LSTM", "XGBoost", "Conformal"],
    status: "github",
    repo: "https://github.com/adinrizkii/meta-stock-forecasting",
    colors: ["#0866FF", "#a5c8ff"]
  },
  {
    title: "Telkomsel Revenue Dashboard",
    viz: "dashboard",
    category: "BI & SQL",
    period: "Jan – Mar 2026",
    desc: "Data analyst internship: cleaned transaction data and built a Power BI dashboard on a 17-table model with DAX for MoM, YoY, YTD and target achievement.",
    metrics: [
      { value: "350K+", label: "transaction records" },
      { value: "6", label: "dashboard pages" },
      { value: "17", label: "tables in data model" }
    ],
    tags: ["Power BI", "DAX", "Power Query", "Excel"],
    status: "internal",
    repo: "",
    colors: ["#ED1C24", "#ffd23f"]
  },
  {
    title: "Hourly Electricity Demand Forecasting",
    viz: "demand",
    category: "Time Series",
    period: "May – Jun 2026",
    desc: "Team project forecasting Ontario hourly demand. Benchmarked seasonal naive, XGBoost (skforecast), Prophet and Singular Spectrum Analysis in R.",
    metrics: [
      { value: "5.96%", label: "validation MAPE" },
      { value: "−37%", label: "vs seasonal naive" },
      { value: "47,664", label: "hourly observations" }
    ],
    tags: ["R", "XGBoost", "Prophet", "SSA", "Optuna"],
    status: "soon",
    repo: "",
    colors: ["#3a4bff", "#8fd3ff"]
  },
  {
    title: "Phishing URL Detection",
    viz: "roc",
    category: "Machine Learning",
    period: "Nov – Dec 2025",
    desc: "DSCO competition. Engineered features from raw URLs after KS-test and mutual-information screening, then rank-averaged five boosting models.",
    metrics: [
      { value: "0.994", label: "CV ROC-AUC" },
      { value: "222", label: "engineered features" },
      { value: "80,974", label: "URLs" }
    ],
    tags: ["LightGBM", "XGBoost", "CatBoost", "Feature engineering"],
    status: "soon",
    repo: "",
    colors: ["#7a3cff", "#ff8fd1"]
  },
  {
    title: "INTELECTA Temperature Prediction",
    viz: "mape",
    category: "Machine Learning",
    period: "Oct 2025",
    desc: "Team lead, Team NARRA. Chose LightGBM via year-grouped 10-fold CV and cut error with feature engineering, an auxiliary classifier feature and Optuna tuning.",
    metrics: [
      { value: "−19%", label: "out-of-fold MAPE" },
      { value: "0.825", label: "OOF MAPE (from 1.021)" },
      { value: "8,000", label: "agro-climate records" }
    ],
    tags: ["LightGBM", "Optuna", "Grouped CV"],
    status: "soon",
    repo: "",
    colors: ["#0f8b8d", "#a8e6cf"]
  },
  {
    title: "Customer Repurchase Prediction",
    viz: "drivers",
    category: "Machine Learning",
    period: "Jul 2025",
    desc: "Joined member, product and transaction tables into RFM, tenure and discount-affinity features to predict which retail members will buy again.",
    metrics: [
      { value: "RFM", label: "+ tenure features" },
      { value: "2", label: "boosting models" },
      { value: "City", label: "strongest driver, then recency" }
    ],
    tags: ["LightGBM", "XGBoost", "SHAP", "SQL"],
    status: "soon",
    repo: "",
    colors: ["#ff6b4a", "#ffd23f"]
  }
];

const EXPERIENCE = [
  {
    role: "Data Analyst Intern",
    org: "Telkomsel Witel Solo",
    period: "Jan – Mar 2026",
    points: [
      "Cleaned and validated 350,000+ transaction records for revenue reporting across Surakarta, Boyolali and Wonogiri.",
      "Built a 6-page Power BI dashboard on a 17-table model: revenue vs target, package and channel mix, sell-out, vouchers and Halo+ sales.",
      "Wrote DAX for MoM, YoY, YTD, target achievement and rolling 3-month transactions, down to cluster, city and district.",
      "Presented insights to stakeholders and helped run Power BI training so teams could self-serve."
    ]
  },
  {
    role: "Teaching Assistant (part-time)",
    org: "Kumon Abdul Muis",
    period: "Sep 2026 – now",
    points: [
      "Part of a 6-person team serving 67+ students: grading, progress tracking and class supervision.",
      "Plan each student's worksheet sets from their progress and report updates to parents."
    ]
  },
  {
    role: "Private Tutor, Mathematics & Data Analysis",
    org: "Freelance",
    period: "Feb 2026 – now",
    points: [
      "Teach mathematics to junior and senior high school students.",
      "Guide clients through preprocessing and statistical analysis so they can repeat each step on their own."
    ]
  }
];

const ACTIVITIES = [
  {
    role: "Team Lead",
    org: "Team NARRA · INTELECTA Data Mining Competition",
    period: "Oct 2025",
    points: ["Coordinated EDA, feature engineering, model tuning and the final submission for the qualifying round."]
  },
  {
    role: "Participant",
    org: "DSCO Data Science Competition",
    period: "Nov – Dec 2025",
    points: ["Phishing URL detection on 80,974 URLs; five boosting models reached 0.994 cross-validated ROC-AUC."]
  },
  {
    role: "Participant",
    org: "Compfest 17 · Data Analytics Dash",
    period: "Sep 2025",
    points: ["Answered business questions with SQL (joins, subqueries, aggregations) under competition time limits."]
  },
  {
    role: "Committee Member",
    org: "Statistical Infographic Competition (SSIC) · Sebelas Maret Statistics Fair",
    period: "May – Nov 2024",
    points: ["Planned the competition timeline, publications and communication with participants and judges.",
             "Coordinated the final round so it ran on schedule."]
  }
];

const SKILLS = {
  "Analytics & BI": ["SQL", "Excel", "Power BI (DAX, Power Query)", "Tableau", "KPI tracking", "Data storytelling"],
  "Programming": ["Python", "pandas", "scikit-learn", "LightGBM / XGBoost", "TensorFlow / Keras", "PyTorch", "Hugging Face", "statsmodels", "R"],
  "Methods": ["Classification", "Time-series forecasting", "ARIMA / GARCH", "NLP sentiment", "Feature engineering", "Hyperparameter tuning", "Imbalanced data"]
};

const CERTIFICATES = [
  { group: "Business Analytics", items: ["Foundations of Strategic Business Analytics · ESSEC", "Business Analytics for Decision Making · CU Boulder"] },
  { group: "Text Mining & NLP", items: ["Text Mining and Analytics · UIUC", "NLP with Classification and Vector Spaces · DeepLearning.AI", "Hands-on Text Mining and Analytics · Yonsei", "Deep Neural Network for Beginners Using Python · Packt"] },
  { group: "Finance & Risk", items: ["Financial Risk Management with R · Duke", "Python and Statistics for Financial Analysis · HKUST", "Introduction to Risk Management · NYIF"] }
];
