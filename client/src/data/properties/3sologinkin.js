export const property = {
  id: '3sologinkin',
  address: '3 Sologinkin Rd, Rural View QLD 4740',
  domainUrl: 'https://www.domain.com.au/property-profile/3-sologinkin-road-rural-view-qld-4740',
  image: '/images/3Sologinkin/3Sologinkin.jpg',
};

export const purchaseCost = {
  total: 749298.01,
  breakdown: [
    { item: 'Property Price',            amount: 700000.00 },
    { item: 'Stamp Duty',                amount: 24525.00  },
    { item: 'Registration Fees',         amount: 3039.34   },
    { item: 'Conveyancer Fees',          amount: 2560.81   },
    { item: 'Electronic Settlement Fees',amount: 140.58    },
    { item: 'Building & Pest Inspection',amount: 925.00    },
    { item: 'Buyer Agent Fees',          amount: 15990.00  },
    { item: 'Home Insurance (acquisition)', amount: 2118.28 },
  ],
};

// No historical data prior to rental statements — all income/expenses come from imported files.
export const annualData = [];

export const netCost = {
  years: [
    { period: 'Acquisition', expenses: 749298.01, income: 0, net: -749298.01 },
  ],
  totalExpenses: 749298.01,
  totalIncome:   0,
  totalNet:      -749298.01,
};
