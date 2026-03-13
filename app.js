// FRDM Consulting AI Command Center - Main Application JavaScript

// ============================================================================
// CHART MANAGEMENT
// ============================================================================

const chartsInited = {
  overview: false,
  revenue: false,
  students: false,
  pipeline: false
};

const chartInstances = {
  mrrGrowth: null,
  revenueMix: null,
  revenueByStream: null,
  churnRate: null,
  cohortProgress: null,
  conversionFunnel: null
};

// Helper function to destroy a chart if it exists
function destroyChart(chartName) {
  if (chartInstances[chartName]) {
    chartInstances[chartName].destroy();
    chartInstances[chartName] = null;
  }
}

// ============================================================================
// NAVIGATION LOGIC
// ============================================================================

function showPage(id, el, mobileEl) {
  // Remove active class from all pages and nav items
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.mobile-nav-item').forEach(n => n.classList.remove('active'));

  // Add active class to the selected page
  const page = document.getElementById('page-' + id);
  if (page) page.classList.add('active');

  // Mark the clicked nav items as active
  if (el) el.classList.add('active');
  if (mobileEl) mobileEl.classList.add('active');

  // Alternative: find nav items by onclick attribute
  document.querySelectorAll('.nav-item').forEach(function(n) {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').indexOf("'" + id + "'") > -1) {
      n.classList.add('active');
    }
  });

  document.querySelectorAll('.mobile-nav-item').forEach(function(n) {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').indexOf("'" + id + "'") > -1) {
      n.classList.add('active');
    }
  });

  // Initialize charts and data for specific pages
  if (id === 'overview') {
    initCharts();
    initBriefings();
  }
  if (id === 'revenue') initRevCharts();
  if (id === 'students') initStudentCharts();
  if (id === 'pipeline') initPipelineCharts();

  // Re-trigger counter animations for visible elements
  animateCounters();

  // Scroll to top
  window.scrollTo(0, 0);
}

// ============================================================================
// CLOCK
// ============================================================================

function updateClock() {
  const now = new Date();
  const clockEl = document.getElementById('clock');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

// Initialize clock on page load
document.addEventListener('DOMContentLoaded', function() {
  updateClock();
  setInterval(updateClock, 1000);
});

// ============================================================================
// DARK MODE TOGGLE
// ============================================================================

function toggleDark() {
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? '' : 'dark';
  document.body.setAttribute('data-theme', newTheme);
  localStorage.setItem('frdm-theme', newTheme);
}

// Load saved theme on page load
document.addEventListener('DOMContentLoaded', function() {
  if (localStorage.getItem('frdm-theme') === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  }
});

// ============================================================================
// ANIMATED COUNTERS
// ============================================================================

function animateCounters() {
  const elements = document.querySelectorAll('[data-count-to]');

  elements.forEach(function(el) {
    // Skip if not visible
    if (el.offsetParent === null) return;

    const target = parseInt(el.getAttribute('data-count-to'), 10);
    const format = el.getAttribute('data-format');
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1200; // milliseconds
    const startTime = Date.now();

    // Reset to 0 first
    el.textContent = prefix + '0' + suffix;

    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      let current = Math.floor(target * progress);

      let displayText = current.toString();
      if (format === 'comma') {
        displayText = current.toLocaleString('en-US');
      }

      el.textContent = prefix + displayText + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    update();
  });
}

// Trigger counter animations on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
  animateCounters();
});

// ============================================================================
// DATA FETCHING PATTERN
// ============================================================================

async function loadPageData(endpoint, callback) {
  try {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    callback(data);
  } catch (err) {
    console.error('Failed to load data from ' + endpoint + ':', err);
  }
}

// ============================================================================
// CHART INITIALIZATION - OVERVIEW PAGE
// ============================================================================

function initCharts() {
  if (chartsInited.overview) return;

  // MRR Growth Chart
  initMRRGrowthChart();

  // Revenue Mix Doughnut Chart
  initRevenueMixChart();

  chartsInited.overview = true;
}

function initMRRGrowthChart() {
  destroyChart('mrrGrowth');

  const ctx = document.getElementById('mrrGrowthChart');
  if (!ctx) return;

  // Demo data: 12 months from April 2025 to March 2026
  const months = [
    'Apr 2025', 'May 2025', 'Jun 2025', 'Jul 2025', 'Aug 2025', 'Sep 2025',
    'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026'
  ];
  const mrrData = [
    285000, 298000, 310000, 325000, 340000, 355000,
    370000, 388000, 405000, 418000, 421000, 423000
  ];

  chartInstances.mrrGrowth = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'MRR',
        data: mrrData,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#2563eb',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: function(value) {
              return '$' + (value / 1000).toFixed(0) + 'K';
            }
          }
        }
      }
    }
  });
}

function initRevenueMixChart() {
  destroyChart('revenueMix');

  const ctx = document.getElementById('revenueMixChart');
  if (!ctx) return;

  const labels = ['Coaching Mastermind', 'Elite Mastermind', 'Live Events', 'Co-Host Program', 'Courses'];
  const data = [142000, 105000, 84000, 63000, 29000];
  const colors = ['#2563eb', '#7c3aed', '#ea580c', '#16a34a', '#0891b2'];

  chartInstances.revenueMix = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderColor: '#fff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      },
      cutout: '65%'
    }
  });
}

// ============================================================================
// CHART INITIALIZATION - REVENUE PAGE
// ============================================================================

function initRevCharts() {
  if (chartsInited.revenue) return;

  // Revenue by Stream Chart
  initRevenueByStreamChart();

  // Churn Rate Trend Chart
  initChurnRateChart();

  chartsInited.revenue = true;
}

function initRevenueByStreamChart() {
  destroyChart('revenueByStream');

  const ctx = document.getElementById('revenueByStreamChart');
  if (!ctx) return;

  const months = [
    'Apr 2025', 'May 2025', 'Jun 2025', 'Jul 2025', 'Aug 2025', 'Sep 2025',
    'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026'
  ];

  const coachingData = [140, 145, 150, 160, 170, 180, 190, 200, 210, 220, 222, 223];
  const eliteData = [100, 102, 105, 110, 115, 122, 130, 138, 145, 152, 154, 155];
  const eventsData = [45, 50, 55, 55, 55, 55, 50, 50, 50, 46, 45, 45];

  const colors = ['#2563eb', '#7c3aed', '#ea580c'];

  chartInstances.revenueByStream = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Coaching Mastermind',
          data: coachingData,
          backgroundColor: colors[0]
        },
        {
          label: 'Elite Mastermind',
          data: eliteData,
          backgroundColor: colors[1]
        },
        {
          label: 'Live Events',
          data: eventsData,
          backgroundColor: colors[2]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' }
      },
      scales: {
        x: { stacked: true },
        y: { stacked: true }
      }
    }
  });
}

function initChurnRateChart() {
  destroyChart('churnRate');

  const ctx = document.getElementById('churnRateChart');
  if (!ctx) return;

  const months = [
    'Apr 2025', 'May 2025', 'Jun 2025', 'Jul 2025', 'Aug 2025', 'Sep 2025',
    'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026'
  ];
  const churnData = [5.2, 4.8, 4.1, 3.9, 4.5, 5.1, 4.2, 3.8, 3.5, 3.2, 3.1, 2.9];

  chartInstances.churnRate = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'Churn Rate (%)',
        data: churnData,
        borderColor: '#dc2626',
        backgroundColor: 'rgba(220, 38, 38, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#dc2626',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value.toFixed(1) + '%';
            }
          }
        }
      }
    }
  });
}

// ============================================================================
// CHART INITIALIZATION - STUDENTS PAGE
// ============================================================================

function initStudentCharts() {
  if (chartsInited.students) return;

  initCohortProgressChart();

  chartsInited.students = true;
}

function initCohortProgressChart() {
  destroyChart('cohortProgress');

  const ctx = document.getElementById('cohortProgressChart');
  if (!ctx) return;

  const months = ['6M Ago', '5M Ago', '4M Ago', '3M Ago', '2M Ago', '1M Ago'];

  const lessThan30 = [15, 18, 20, 22, 24, 26];
  const thirtyTo90 = [28, 30, 32, 35, 38, 40];
  const inProgress = [42, 45, 48, 50, 52, 54];

  chartInstances.cohortProgress = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        {
          label: '< 30d',
          data: lessThan30,
          backgroundColor: '#ea580c'
        },
        {
          label: '30-90d',
          data: thirtyTo90,
          backgroundColor: '#7c3aed'
        },
        {
          label: 'In Progress',
          data: inProgress,
          backgroundColor: '#2563eb'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' }
      },
      scales: {
        x: { grouped: true },
        y: { beginAtZero: true }
      }
    }
  });
}

// ============================================================================
// CHART INITIALIZATION - PIPELINE PAGE
// ============================================================================

function initPipelineCharts() {
  if (chartsInited.pipeline) return;

  initConversionFunnelChart();

  chartsInited.pipeline = true;
}

function initConversionFunnelChart() {
  destroyChart('conversionFunnel');

  const ctx = document.getElementById('conversionFunnelChart');
  if (!ctx) return;

  const stages = ['Discovery Calls', 'Consultations', 'Proposals', 'Closures'];
  const data = [156, 98, 62, 24];
  const colors = ['#2563eb', '#7c3aed', '#ea580c', '#16a34a'];

  chartInstances.conversionFunnel = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: stages,
      datasets: [{
        label: 'Opportunities',
        data: data,
        backgroundColor: colors
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { beginAtZero: true }
      }
    }
  });
}

// ============================================================================
// BRIEFING ITEMS TOGGLE
// ============================================================================

function initBriefings() {
  const briefingItems = document.querySelectorAll('.briefing-item');

  briefingItems.forEach(function(item) {
    item.addEventListener('click', function() {
      this.classList.toggle('open');
    });
  });
}

// ============================================================================
// AI CFO BUDGET SCENARIOS
// ============================================================================

// Budget scenario data
const budgetScenarios = {
  lean: {
    revenue: 380000,
    cogs: 38000,
    marketing: 19000,
    labor: 152000,
    tech: 15000
  },
  base: {
    revenue: 423000,
    cogs: 42000,
    marketing: 34000,
    labor: 169000,
    tech: 21000
  },
  aggressive: {
    revenue: 550000,
    cogs: 55000,
    marketing: 66000,
    labor: 220000,
    tech: 28000
  }
};

function calculateProfitMargin(revenue, cogs, marketing, labor, tech) {
  const totalExpenses = cogs + marketing + labor + tech;
  const profit = revenue - totalExpenses;
  const margin = (profit / revenue) * 100;
  return {
    profit: profit,
    margin: margin.toFixed(1),
    expenses: totalExpenses
  };
}

function showScenario(name) {
  // Hide all scenario views
  document.querySelectorAll('.scenario-view').forEach(el => el.style.display = 'none');

  const scenario = budgetScenarios[name];
  if (!scenario) return;

  // Show the selected scenario
  const view = document.getElementById('scenario-' + name);
  if (view) view.style.display = 'block';

  // Update scenario details
  const calc = calculateProfitMargin(scenario.revenue, scenario.cogs, scenario.marketing, scenario.labor, scenario.tech);

  // Update display elements (assumes HTML structure exists)
  const scenarioDisplay = document.getElementById('scenario-' + name);
  if (scenarioDisplay) {
    const profitEl = scenarioDisplay.querySelector('[data-field="profit"]');
    const marginEl = scenarioDisplay.querySelector('[data-field="margin"]');
    const expensesEl = scenarioDisplay.querySelector('[data-field="expenses"]');

    if (profitEl) profitEl.textContent = '$' + calc.profit.toLocaleString();
    if (marginEl) marginEl.textContent = calc.margin + '%';
    if (expensesEl) expensesEl.textContent = '$' + calc.expenses.toLocaleString();
  }

  // Mark active buttons
  document.querySelectorAll('.scenario-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector('[onclick="showScenario(\'' + name + '\')"]')?.classList.add('active');
}

function showCustom() {
  document.querySelectorAll('.scenario-view').forEach(el => el.style.display = 'none');
  const customView = document.getElementById('scenario-custom');
  if (customView) customView.style.display = 'block';

  document.querySelectorAll('.scenario-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector('[onclick="showCustom()"]')?.classList.add('active');

  updateCustomCalc();
}

function showCompareAll() {
  document.querySelectorAll('.scenario-view').forEach(el => el.style.display = 'none');
  const compareView = document.getElementById('scenario-compare');
  if (compareView) compareView.style.display = 'block';

  document.querySelectorAll('.scenario-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector('[onclick="showCompareAll()"]')?.classList.add('active');

  // Populate comparison table
  const tbody = compareView.querySelector('tbody');
  if (tbody) {
    tbody.innerHTML = '';

    ['Lean', 'Base', 'Aggressive'].forEach((name, idx) => {
      const key = name.toLowerCase();
      const scenario = budgetScenarios[key];
      const calc = calculateProfitMargin(scenario.revenue, scenario.cogs, scenario.marketing, scenario.labor, scenario.tech);

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${name}</td>
        <td>$${scenario.revenue.toLocaleString()}</td>
        <td>$${scenario.cogs.toLocaleString()}</td>
        <td>$${scenario.marketing.toLocaleString()}</td>
        <td>$${scenario.labor.toLocaleString()}</td>
        <td>$${scenario.tech.toLocaleString()}</td>
        <td>$${calc.profit.toLocaleString()}</td>
        <td>${calc.margin}%</td>
      `;
      tbody.appendChild(row);
    });
  }
}

function updateCustomCalc() {
  const revenueInput = document.getElementById('custom-revenue');
  const cogsInput = document.getElementById('custom-cogs');
  const marketingInput = document.getElementById('custom-marketing');
  const laborInput = document.getElementById('custom-labor');
  const techInput = document.getElementById('custom-tech');

  if (!revenueInput) return;

  const revenue = parseFloat(revenueInput.value) || 0;
  const cogs = parseFloat(cogsInput?.value) || 0;
  const marketing = parseFloat(marketingInput?.value) || 0;
  const labor = parseFloat(laborInput?.value) || 0;
  const tech = parseFloat(techInput?.value) || 0;

  const calc = calculateProfitMargin(revenue, cogs, marketing, labor, tech);

  // Update display
  const profitEl = document.getElementById('custom-profit');
  const marginEl = document.getElementById('custom-margin');
  const expensesEl = document.getElementById('custom-expenses');

  if (profitEl) profitEl.textContent = '$' + calc.profit.toLocaleString();
  if (marginEl) marginEl.textContent = calc.margin + '%';
  if (expensesEl) expensesEl.textContent = '$' + calc.expenses.toLocaleString();
}

// ============================================================================
// AGENT TASKS LOADING
// ============================================================================

async function loadAgentData() {
  // Try to load agent tasks
  await loadPageData('/api/agents/tasks', function(data) {
    if (data && data.tasks && Array.isArray(data.tasks)) {
      const tasksContainer = document.getElementById('agent-tasks');
      if (tasksContainer) {
        tasksContainer.innerHTML = '';
        data.tasks.forEach(function(task) {
          const taskEl = document.createElement('div');
          taskEl.className = 'agent-task-item';
          taskEl.innerHTML = `
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-status">${escapeHtml(task.status)}</div>
          `;
          tasksContainer.appendChild(taskEl);
        });
      }
    }
  });

  // Try to load agent suggestions
  await loadPageData('/api/agents/suggestions', function(data) {
    if (data && data.suggestions && Array.isArray(data.suggestions)) {
      const suggestionsContainer = document.getElementById('agent-suggestions');
      if (suggestionsContainer) {
        suggestionsContainer.innerHTML = '';
        data.suggestions.forEach(function(suggestion) {
          const suggestionEl = document.createElement('div');
          suggestionEl.className = 'agent-suggestion-item';
          suggestionEl.innerHTML = `
            <div class="suggestion-text">${escapeHtml(suggestion.text)}</div>
          `;
          suggestionsContainer.appendChild(suggestionEl);
        });
      }
    }
  });
}

// Helper function to escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
  // Load agent data (falls back gracefully if server isn't running)
  loadAgentData();

  // Initialize the first page (Overview)
  const firstNavItem = document.querySelector('.nav-item');
  if (firstNavItem) {
    showPage('overview', firstNavItem, document.querySelector('.mobile-nav-item'));
  }
});

// ============================================================================
// RESPONSIVE MOBILE MENU
// ============================================================================

function toggleMobileMenu() {
  const menu = document.querySelector('.mobile-nav');
  if (menu) {
    menu.classList.toggle('active');
  }
}

// Close mobile menu when a nav item is clicked
document.addEventListener('DOMContentLoaded', function() {
  const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  mobileNavItems.forEach(function(item) {
    item.addEventListener('click', function() {
      const menu = document.querySelector('.mobile-nav');
      if (menu) {
        menu.classList.remove('active');
      }
    });
  });
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Re-initialize counters when page visibility changes
document.addEventListener('visibilitychange', function() {
  if (!document.hidden) {
    animateCounters();
  }
});

// Export functions for HTML onclick handlers
window.showPage = showPage;
window.toggleDark = toggleDark;
window.toggleMobileMenu = toggleMobileMenu;
window.showScenario = showScenario;
window.showCustom = showCustom;
window.showCompareAll = showCompareAll;
window.updateCustomCalc = updateCustomCalc;
