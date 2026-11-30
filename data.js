// =====================================================
//  PORTFOLIO DATA — edit this file to update the site
//  Add a project: copy one { ... } block in PROJECTS and change it.
//  status: "github"   = public repo (fill in repo)
//          "progress" = still being reworked
//          "soon"     = repo coming soon
//          "internal" = company work, not public
//  viz: thumbnail drawing (sentiment, rmse, dashboard, demand, roc, mape, drivers, stock)
//  details: text for the project pop-up (problem, approach bullets, result)
//  images:  charts shown in the pop-up and in the "Inside the notebooks" strip (wide: true = full width in the pop-up)
//  skills:  names from SKILLS below; clicking a skill highlights these projects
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
    colors: ["#00AA13", "#9be15d"],
    slug: "gojek",
    skills: ["Python", "pandas", "scikit-learn", "Hugging Face", "Classification", "NLP sentiment"],
    details: {
      problem: "Star ratings are a noisy proxy for what Indonesian users actually write about the Gojek app. The goal was text-based sentiment labels and a model that can label new reviews at scale.",
      approach: [
        "Collected 65,535 Play Store reviews (May 2025 – Oct 2026); removed 632 empty and 21,691 duplicate texts, leaving 43,212 unique reviews.",
        "Labelled them with the InSet lexicon plus domain adjustments, which raised label–rating agreement (Cohen's κ) from 0.32 to 0.46.",
        "Split 80/10/10 and compared TF-IDF + Linear SVM against a fine-tuned IndoBERTweet."
      ],
      result: "IndoBERTweet reached 0.858 macro-F1 versus 0.833 for TF-IDF + Linear SVM."
    },
    images: [
      { src: "img/projects/gojek/model_confusion_matrix.webp", caption: "Confusion matrices on the test set: TF-IDF + Linear SVM vs IndoBERTweet" },
      { src: "img/projects/gojek/lexicon_label_by_rating.webp", caption: "Lexicon label share by star rating" },
      { src: "img/projects/gojek/wordcloud_train.webp", caption: "Most frequent words per sentiment class (training set)" }
    ]
  },
  {
    title: "Olist E-commerce Demand Forecasting",
    viz: "demand",
    category: "Time Series",
    period: "Nov 2026",
    desc: "Weekly planning forecast of daily orders for 8 product categories of a Brazilian marketplace, plus Black Friday uplift and seller concentration.",
    metrics: [
      { value: "−21%", label: "error vs seasonal naive (DM p = 0.014)" },
      { value: "+173%", label: "Black Friday week orders" },
      { value: "67%", label: "of GMV from top 10% of sellers" }
    ],
    tags: ["Python", "LightGBM", "Prophet", "ETS", "Optuna"],
    status: "github",
    repo: "https://github.com/adinrizkii/olist-demand-forecasting",
    colors: ["#2b59c3", "#ffcf56"],
    slug: "olist",
    skills: ["Python", "LightGBM / XGBoost", "Prophet", "statsmodels", "Optuna", "Time-series forecasting"],
    details: {
      problem: "How many orders will each product category get on each day of next week? A marketplace team needs that number every Sunday to plan courier capacity, seller stock alerts and campaign budgets.",
      approach: [
        "Made weekly walk-forward forecasts (every Sunday for Monday–Sunday, refit each week) for 8 category series of the Olist marketplace.",
        "Compared a seasonal naive baseline, ETS, Prophet and one global LightGBM tuned with Optuna, and tested the gains with Diebold–Mariano tests.",
        "Estimated the Black Friday 2017 effect against a counterfactual built from the same weekdays in the four weeks before, and measured seller concentration."
      ],
      result: "LightGBM cut daily-order error 21% versus the seasonal naive baseline (DM p = 0.014). Black Friday brought 7.5× the orders of a normal Friday, and the top 10% of sellers generated 67% of GMV."
    },
    images: [
      { src: "img/projects/olist/fig2_test_forecast.webp", caption: "Test weeks: daily orders forecast every Sunday for the next week, and test error by model" },
      { src: "img/projects/olist/fig4_black_friday.webp", wide: true, caption: "Black Friday 2017: actual vs expected orders, and week uplift by category" },
      { src: "img/projects/olist/fig5_sellers.webp", wide: true, caption: "Seller concentration, sellers per month and GMV share by seller state" }
    ]
  },
  {
    title: "Türkiye Gross Reserves Volatility",
    viz: "rmse",
    category: "Time Series",
    period: "Oct – Nov 2026",
    desc: "Compared 16 ARIMA, GARCH, deep-learning and hybrid models with rolling-origin evaluation, DM tests and a Model Confidence Set, then simulated a 2026 Reserves-at-Risk fan chart.",
    metrics: [
      { value: "−23%", label: "RMSE vs random walk (12 m)" },
      { value: "16", label: "models compared" },
      { value: "5,000", label: "simulated paths" }
    ],
    tags: ["ARIMA", "GARCH", "LSTM", "statsmodels"],
    status: "github",
    repo: "https://github.com/adinrizkii/turkiye-reserves-volatility",
    colors: ["#E30A17", "#ffb4a2"],
    slug: "turkiye",
    skills: ["Python", "statsmodels", "Time-series forecasting", "ARIMA / GARCH"],
    details: {
      problem: "How volatile are Türkiye's gross FX reserves, and can statistical or deep-learning models forecast them better than a random walk?",
      approach: [
        "Used monthly CBRT EVDS data and ICSS break detection to mark high-volatility regimes.",
        "Compared 16 models (ARIMA, GARCH(1,1) Student-t, LSTM, GRU and ARIMA–GARCH–LSTM hybrids) with rolling-origin evaluation.",
        "Tested differences with Diebold–Mariano tests and a 90% Model Confidence Set, then simulated 5,000 paths for a 2026 Reserves-at-Risk fan chart."
      ],
      result: "The ARIMA–GARCH–LSTM hybrid had 23% lower RMSE than the random walk at 12 months (ratio 0.770), but the gap is not statistically significant (DM p 0.11–0.35) and every model stays in the 90% MCS. The December 2026 forecast is about USD 209 bn (95% interval 151–301 bn)."
    },
    images: [
      { src: "img/projects/turkiye/fig3_rmse_vs_random_walk.webp", caption: "RMSE relative to the random walk by forecast horizon" },
      { src: "img/projects/turkiye/fig5_fan_chart_2026.webp", caption: "2026 Reserves-at-Risk fan chart (50 / 80 / 95% intervals)" },
      { src: "img/projects/turkiye/fig1_reserves_returns_icss.webp", caption: "Gross reserves and log returns with ICSS high-volatility regimes" }
    ]
  },
  {
    title: "META Stock Forecasting",
    viz: "stock",
    category: "Time Series",
    period: "Nov 2025 · rebuilt Nov 2026",
    desc: "Leakage-free rebuild of an earlier forecast that only matched a random walk. Six models and walk-forward tests showed no significant edge; conformal intervals gave sharper uncertainty.",
    metrics: [
      { value: "0.9945", label: "best Theil U2 (GRU)" },
      { value: "94.8%", label: "interval coverage" },
      { value: "37%", label: "narrower intervals" }
    ],
    tags: ["Python", "GRU", "LSTM", "XGBoost", "Conformal"],
    status: "github",
    repo: "https://github.com/adinrizkii/meta-stock-forecasting",
    colors: ["#0866FF", "#a5c8ff"],
    slug: "meta",
    skills: ["Python", "pandas", "LightGBM / XGBoost", "Time-series forecasting", "ARIMA / GARCH", "Hyperparameter tuning"],
    details: {
      problem: "An earlier neural-network forecast of META looked accurate (RMSE 15.96), but a random walk scored almost the same (15.98) and the pipeline leaked future data.",
      approach: [
        "Rebuilt the pipeline leakage-free on daily yfinance prices from May 2012 to Nov 2025 (3,403 closes): train to 2021, validate 2022–2023, test Jan 2024 – Nov 2025 (480 days).",
        "Compared six models (historical mean, ARIMA(3,0,3), XGBoost, MLP, LSTM, GRU) over 5 seeds with walk-forward refits every 126 days.",
        "Judged them with Theil U2, Diebold–Mariano tests and a Model Confidence Set, and added adaptive conformal prediction intervals."
      ],
      result: "Best Theil U2 was 0.9945 (GRU), and no model beat the random walk significantly. The conformal intervals hit 94.8% coverage (target 95%) while being 37% narrower than the naive interval."
    },
    images: [
      { src: "img/projects/meta/fig4_actual_vs_pred.webp", caption: "Actual vs one-day-ahead GRU forecast on the test period" },
      { src: "img/projects/meta/fig5_intervals.webp", caption: "Adaptive conformal intervals vs the naive ±1.96·RMSE band" },
      { src: "img/projects/meta/fig3_cssed.webp", caption: "Cumulative squared-error difference against the random walk" }
    ]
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
    colors: ["#ED1C24", "#ffd23f"],
    slug: "telkomsel",
    skills: ["Excel", "Power BI (DAX, Power Query)", "KPI tracking", "Data storytelling"],
    details: {
      problem: "Regional teams needed one reliable view of revenue, targets and sales across Surakarta, Boyolali and Wonogiri instead of scattered spreadsheets.",
      approach: [
        "Cleaned and validated 350,000+ transaction records with Power Query and Excel.",
        "Modelled 17 tables and wrote DAX for MoM, YoY, YTD, target achievement and rolling 3-month transactions, down to cluster, city and district.",
        "Built 6 report pages: revenue vs target, package and channel mix, sell-out, vouchers and Halo+ sales."
      ],
      result: "Presented insights to stakeholders and helped run Power BI training so teams could self-serve. The dashboard holds internal company data, so it is not shown here."
    },
    images: []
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
    colors: ["#7a3cff", "#ff8fd1"],
    slug: "phishing",
    skills: ["LightGBM / XGBoost", "Classification", "Feature engineering", "CatBoost", "Cross-validation"],
    details: {
      problem: "DSCO competition: flag phishing URLs from the raw URL string alone.",
      approach: [
        "Engineered 222 features from 80,974 raw URLs.",
        "Screened features with KS tests and mutual information.",
        "Benchmarked 6 model families, then rank-averaged five boosting models (LightGBM, XGBoost, CatBoost and variants)."
      ],
      result: "Each of the five boosting models reached 0.994 cross-validated ROC-AUC."
    },
    images: []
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
    colors: ["#0f8b8d", "#a8e6cf"],
    slug: "intelecta",
    skills: ["LightGBM / XGBoost", "Feature engineering", "Hyperparameter tuning", "Optuna", "Cross-validation"],
    details: {
      problem: "INTELECTA data-mining competition: predict temperature from 8,000 agro-climate records.",
      approach: [
        "Led Team NARRA through EDA, feature engineering, tuning and submission.",
        "Chose LightGBM over XGBoost and CatBoost with year-grouped 10-fold cross-validation, which avoids leakage across years.",
        "Added an auxiliary classifier output as a feature and ran 75 Optuna tuning trials."
      ],
      result: "Out-of-fold MAPE fell from 1.021 to 0.825 (−19%)."
    },
    images: []
  },
  {
    title: "Customer Repurchase Prediction",
    viz: "drivers",
    category: "Machine Learning",
    period: "Jul 2025",
    desc: "Joined member, product and transaction tables into RFM, tenure, purchase-interval and discount-affinity features to predict which retail members will buy again.",
    metrics: [
      { value: "RFM", label: "+ tenure features" },
      { value: "2", label: "boosting models" },
      { value: "City", label: "top driver, then recency & tenure" }
    ],
    tags: ["LightGBM", "XGBoost", "Grouped CV", "SQL"],
    status: "soon",
    repo: "",
    colors: ["#ff6b4a", "#ffd23f"],
    slug: "repurchase",
    skills: ["SQL", "LightGBM / XGBoost", "Classification", "Feature engineering", "Cross-validation"],
    details: {
      problem: "Predict which retail members will buy again, so campaigns can target the right people.",
      approach: [
        "Joined member, product and transaction tables.",
        "Built RFM, tenure, purchase-interval and discount-affinity features at customer level.",
        "Trained LightGBM and XGBoost with grouped cross-validation."
      ],
      result: "Feature importance showed city, recency and membership tenure as the strongest drivers of repurchase."
    },
    images: []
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
      "Analyzed revenue, package, channel and regional performance with EDA and Excel to surface trends and gaps.",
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
      "Teach mathematics to junior and senior high school students, adapting explanations and practice to each student's level.",
      "Guide clients through preprocessing and statistical analysis, troubleshooting problems and explaining each step so they can repeat it on their own."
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
    points: ["Phishing URL detection on 80,974 URLs; benchmarked 6 model families, and five boosting models each reached 0.994 cross-validated ROC-AUC."]
  },
  {
    role: "Participant",
    org: "Compfest 17 · Data Analytics Dash",
    period: "Sep 2025",
    points: ["Translated business questions into SQL on relational datasets for product-level sales and pricing insights, using joins, subqueries, aggregations and conditional filters under time limits."]
  },
  {
    role: "Committee Member",
    org: "Statistical Infographic Competition (SSIC) · Sebelas Maret Statistics Fair",
    period: "May – Nov 2024",
    points: ["Planned the competition timeline, publications and communication with participants and judges.",
             "Coordinated the final round so it ran on schedule."]
  }
];

// Skills appear on the site only when at least one project lists them in its `skills`.
const SKILLS = {
  "Analytics & BI": ["SQL", "Excel", "Power BI (DAX, Power Query)", "Tableau", "KPI tracking", "Data storytelling"],
  "Programming": ["Python", "pandas", "scikit-learn", "LightGBM / XGBoost", "CatBoost", "TensorFlow / Keras", "PyTorch", "Hugging Face", "statsmodels", "Prophet", "Optuna", "R"],
  "Methods": ["Classification", "Time-series forecasting", "ARIMA / GARCH", "NLP sentiment", "Feature engineering", "Hyperparameter tuning", "Cross-validation", "Imbalanced data"]
};

const CERTIFICATES = [
  { group: "Business Analytics", items: ["Foundations of Strategic Business Analytics · ESSEC", "Business Analytics for Decision Making · CU Boulder"] },
  { group: "Text Mining & NLP", items: ["Text Mining and Analytics · UIUC", "NLP with Classification and Vector Spaces · DeepLearning.AI", "Hands-on Text Mining and Analytics · Yonsei", "Deep Neural Network for Beginners Using Python · Packt"] },
  { group: "Finance & Risk", items: ["Financial Risk Management with R · Duke", "Python and Statistics for Financial Analysis · HKUST", "Introduction to Risk Management · NYIF"] }
];

// =====================================================
//  MOMENTS — your own photos and short videos (internship, competitions, events)
//  Shown under Education in the About section as a slider, only when this list is not empty.
//  Put files in img/photos/ and add one line each:
//    photo: { src: "img/photos/name.webp", caption: "..." }
//    video: { video: "img/photos/name.mp4", poster: "img/photos/name.jpg", caption: "..." }
//  size: "tall" for portrait pictures (narrow card); leave it out for landscape ones (wide card).
//  The cards form a slider: swipe, scroll sideways or use the arrows.
//  Videos play silently on loop; click to open them larger with controls.
//  start: second the preview starts at (match the poster frame) · focus: which part of the picture stays visible in the tile, e.g. "center 45%"
// =====================================================
const PHOTOS = [
  { src: "img/photos/telkomsel-team.webp", caption: "With the team at Telkomsel Witel Solo", size: "tall" },
  { video: "img/photos/telkomsel-dashboard.mp4", poster: "img/photos/telkomsel-dashboard.jpg", start: 4.4, focus: "center 45%", caption: "Working on the Power BI dashboard", size: "tall" },
  { src: "img/photos/telkomsel-office.webp", caption: "Internship crew at the Witel Solo office" },
  { src: "img/photos/telkomsel-presentation.webp", caption: "Team presentation session at Telkomsel" }
];
