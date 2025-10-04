// Global Application State
const appState = {
  data: {
    skus: [],
    sales: [],
    inventory: [],
    uploadStatus: {
      skus: false,
      sales: false,
      inventory: false
    }
  },
  charts: {
    forecast: null,
    inventory: null
  },
  settings: {
    darkMode: false,
    notifications: true,
    autoRefresh: false
  },
  currentSection: 'dashboard'
};

// Sample data for initial display
const sampleData = {
  skus: [
    {id: "SKU001", name: "Electronics Product 1", cost: 33.13, leadtime: 15},
    {id: "SKU002", name: "Home & Garden Product 2", cost: 97.54, leadtime: 10},
    {id: "SKU003", name: "Office Supplies Product 3", cost: 53.26, leadtime: 20}
  ],
  sales: [
    {date: "2024-01-01", skuid: "SKU001", quantity: 96},
    {date: "2024-01-04", skuid: "SKU001", quantity: 152},
    {date: "2024-01-05", skuid: "SKU001", quantity: 163},
    {date: "2024-01-06", skuid: "SKU002", quantity: 75},
    {date: "2024-01-07", skuid: "SKU003", quantity: 42}
  ],
  inventory: [
    {skuid: "SKU001", onhand: 38, onorder: 135},
    {skuid: "SKU002", onhand: 168, onorder: 63},
    {skuid: "SKU003", onhand: 213, onorder: 121}
  ]
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  console.log('Initializing AI Supply Chain Optimizer...');
  
  // Load sample data initially
  loadSampleData();
  
  // Initialize all components
  initializeNavigation();
  initializeUpload();
  initializeChat();
  initializeSettings();
  initializeCharts();
  
  // Update UI with initial data
  updateAllSections();
  
  // Show dashboard by default
  showSection('dashboard');
  
  console.log('Application initialized successfully');
}

function loadSampleData() {
  appState.data.skus = [...sampleData.skus];
  appState.data.sales = [...sampleData.sales];
  appState.data.inventory = [...sampleData.inventory];
  console.log('Sample data loaded');
}

// Navigation System
function initializeNavigation() {
  const navTabs = document.querySelectorAll('.nav-tab');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navTabsContainer = document.getElementById('navTabs');
  const mobileOverlay = document.getElementById('mobileOverlay');
  
  // Desktop navigation
  navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const section = tab.getAttribute('data-section');
      showSection(section);
      updateActiveTab(tab);
      
      // Close mobile menu if open
      if (navTabsContainer.classList.contains('active')) {
        navTabsContainer.classList.remove('active');
        mobileOverlay.classList.remove('active');
      }
    });
  });
  
  // Mobile menu toggle
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navTabsContainer.classList.toggle('active');
      mobileOverlay.classList.toggle('active');
    });
  }
  
  // Close mobile menu when overlay is clicked
  if (mobileOverlay) {
    mobileOverlay.addEventListener('click', () => {
      navTabsContainer.classList.remove('active');
      mobileOverlay.classList.remove('active');
    });
  }
  
  // Handle touch events for mobile
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  });
  
  document.addEventListener('touchmove', (e) => {
    const touchEndY = e.touches[0].clientY;
    const deltaY = touchStartY - touchEndY;
    
    // Simple swipe detection for mobile navigation
    if (Math.abs(deltaY) > 50) {
      // Could implement swipe navigation here if needed
    }
  });
}

function showSection(sectionId) {
  console.log(`Showing section: ${sectionId}`);
  
  // Hide all sections
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => {
    section.classList.remove('active');
  });
  
  // Show target section
  const targetSection = document.getElementById(`${sectionId}-section`);
  if (targetSection) {
    targetSection.classList.add('active');
    appState.currentSection = sectionId;
    
    // Update page title
    updatePageTitle(sectionId);
    
    // Refresh charts if analytics section
    if (sectionId === 'analytics') {
      setTimeout(() => {
        refreshCharts();
      }, 100);
    }
    
    // Load chat messages if chat section
    if (sectionId === 'chat') {
      initializeChatMessages();
    }
  }
}

function updateActiveTab(activeTab) {
  const navTabs = document.querySelectorAll('.nav-tab');
  navTabs.forEach(tab => tab.classList.remove('active'));
  activeTab.classList.add('active');
}

function updatePageTitle(section) {
  const titles = {
    dashboard: 'Dashboard - AI Supply Chain Optimizer',
    analytics: 'Analytics - AI Supply Chain Optimizer',
    reports: 'Reports - AI Supply Chain Optimizer',
    chat: 'AI Chat - AI Supply Chain Optimizer',
    upload: 'Upload Data - AI Supply Chain Optimizer',
    settings: 'Settings - AI Supply Chain Optimizer'
  };
  document.title = titles[section] || 'AI Supply Chain Optimizer';
}

// File Upload System
function initializeUpload() {
  const uploadTypes = ['skus', 'sales', 'inventory'];
  
  uploadTypes.forEach(type => {
    const uploadArea = document.getElementById(`${type}-upload-area`);
    const fileInput = document.getElementById(`${type}-file-input`);
    
    if (uploadArea && fileInput) {
      // Click to upload
      uploadArea.addEventListener('click', () => {
        fileInput.click();
      });
      
      // File input change
      fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          handleFileUpload(e.target.files[0], type);
        }
      });
      
      // Drag and drop
      uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
      });
      
      uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
      });
      
      uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
          handleFileUpload(e.dataTransfer.files[0], type);
        }
      });
    }
  });
}

async function handleFileUpload(file, type) {
  console.log(`Processing ${type} file:`, file.name);
  
  if (!file.name.toLowerCase().endsWith('.csv')) {
    showNotification('Please upload a CSV file only.', 'error');
    return;
  }
  
  const uploadArea = document.getElementById(`${type}-upload-area`);
  const progressBar = document.getElementById(`${type}-progress`);
  
  try {
    // Show uploading state
    uploadArea.classList.add('uploading');
    if (progressBar) {
      progressBar.style.display = 'block';
    }
    
    // Process the file
    const data = await processCSVFile(file, type);
    
    // Store the data
    appState.data[type] = data;
    appState.data.uploadStatus[type] = true;
    
    // Update UI
    uploadArea.classList.remove('uploading');
    uploadArea.classList.add('success');
    
    const uploadText = uploadArea.querySelector('.upload-text span');
    if (uploadText) {
      uploadText.innerHTML = `<i class="fas fa-check"></i> ${file.name} uploaded successfully`;
    }
    
    // Update status indicators
    updateUploadStatusIndicators();
    
    // Update all sections with new data
    updateAllSections();
    
    showNotification(`${type.toUpperCase()} data uploaded successfully! ${data.length} records processed.`, 'success');
    
    // Check if all files are uploaded
    const allUploaded = Object.values(appState.data.uploadStatus).every(status => status);
    if (allUploaded) {
      showNotification('All data files uploaded! Your dashboard is now live with real data.', 'success');
      hideUploadBanner();
    }
    
  } catch (error) {
    console.error('Upload error:', error);
    uploadArea.classList.remove('uploading');
    uploadArea.classList.add('error');
    
    const uploadText = uploadArea.querySelector('.upload-text span');
    if (uploadText) {
      uploadText.innerHTML = `<i class="fas fa-times"></i> Error uploading ${file.name}`;
    }
    
    showNotification(`Error uploading ${type} file: ${error.message}`, 'error');
  } finally {
    if (progressBar) {
      setTimeout(() => {
        progressBar.style.display = 'none';
      }, 1000);
    }
  }
}

function processCSVFile(file, type) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      try {
        const csvText = e.target.result;
        const data = parseCSV(csvText, type);
        
        if (validateCSVData(data, type)) {
          resolve(data);
        } else {
          reject(new Error(`Invalid CSV format for ${type}. Please check the required columns.`));
        }
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

function parseCSV(csvText, type) {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV file must have at least a header and one data row');
  }
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue; // Skip empty lines
    
    const values = parseCSVLine(lines[i]);
    const row = {};
    
    headers.forEach((header, index) => {
      if (values[index] !== undefined) {
        row[header] = values[index].trim();
      }
    });
    
    // Convert data types based on type
    convertRowDataTypes(row, type);
    data.push(row);
  }
  
  return data;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
}

function convertRowDataTypes(row, type) {
  if (type === 'skus') {
    row.cost = parseFloat(row.cost) || 0;
    row.leadtime = parseInt(row.leadtime) || 0;
  } else if (type === 'sales') {
    row.quantity = parseInt(row.quantity) || 0;
  } else if (type === 'inventory') {
    row.onhand = parseInt(row.onhand) || 0;
    row.onorder = parseInt(row.onorder) || 0;
  }
}

function validateCSVData(data, type) {
  if (!data || data.length === 0) return false;
  
  const requiredColumns = {
    skus: ['id', 'name', 'cost', 'leadtime'],
    sales: ['date', 'skuid', 'quantity'],
    inventory: ['skuid', 'onhand', 'onorder']
  };
  
  const required = requiredColumns[type];
  if (!required) return false;
  
  const firstRow = data[0];
  return required.every(col => firstRow.hasOwnProperty(col));
}

function updateUploadStatusIndicators() {
  const statusDots = {
    skus: document.getElementById('skusStatusDot'),
    sales: document.getElementById('salesStatusDot'),
    inventory: document.getElementById('inventoryStatusDot')
  };
  
  Object.keys(statusDots).forEach(type => {
    const dot = statusDots[type];
    if (dot && appState.data.uploadStatus[type]) {
      dot.classList.add('uploaded');
    }
  });
}

function hideUploadBanner() {
  const banner = document.getElementById('uploadStatusBanner');
  if (banner) {
    banner.style.display = 'none';
  }
}

// Data Analysis & KPI Calculations
function updateAllSections() {
  updateKPIs();
  updateCharts();
  updateReportsSection();
  updateSettingsStats();
  console.log('All sections updated with latest data');
}

function updateKPIs() {
  const kpis = calculateKPIs();
  
  // Update KPI values
  updateElement('fillRateValue', `${kpis.fillRate.toFixed(1)}%`);
  updateElement('daysInventoryValue', kpis.daysInventory.toString());
  updateElement('inventoryValueKPI', formatCurrency(kpis.inventoryValue));
  updateElement('totalSkusValue', kpis.totalSkus.toString());
  
  // Update report metrics
  updateElement('reportFillRate', `${kpis.fillRate.toFixed(1)}%`);
  updateElement('reportDaysInventory', `${kpis.daysInventory} days`);
  updateElement('reportInventoryValue', formatCurrency(kpis.inventoryValue));
  updateElement('reportForecastAccuracy', `${kpis.forecastAccuracy.toFixed(1)}%`);
}

function calculateKPIs() {
  const data = appState.data;
  
  if (data.skus.length === 0 || data.sales.length === 0 || data.inventory.length === 0) {
    return {
      fillRate: 95.2,
      daysInventory: 45,
      inventoryValue: 12450,
      totalSkus: data.skus.length || 3,
      forecastAccuracy: 87.2
    };
  }
  
  // Calculate actual KPIs from data
  const totalSales = data.sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const totalInventoryValue = calculateTotalInventoryValue();
  const fillRate = calculateFillRate();
  const daysInventory = calculateDaysOfInventory();
  const forecastAccuracy = calculateForecastAccuracy();
  
  return {
    fillRate: fillRate,
    daysInventory: daysInventory,
    inventoryValue: totalInventoryValue,
    totalSkus: data.skus.length,
    forecastAccuracy: forecastAccuracy
  };
}

function calculateTotalInventoryValue() {
  let totalValue = 0;
  
  appState.data.inventory.forEach(invItem => {
    const sku = appState.data.skus.find(s => s.id === invItem.skuid);
    if (sku) {
      totalValue += (invItem.onhand + invItem.onorder) * sku.cost;
    }
  });
  
  return totalValue;
}

function calculateFillRate() {
  const data = appState.data;
  let fillableOrders = 0;
  let totalOrders = data.sales.length;
  
  data.sales.forEach(sale => {
    const inventory = data.inventory.find(inv => inv.skuid === sale.skuid);
    if (inventory && inventory.onhand >= sale.quantity) {
      fillableOrders++;
    }
  });
  
  return totalOrders > 0 ? (fillableOrders / totalOrders) * 100 : 95.2;
}

function calculateDaysOfInventory() {
  const data = appState.data;
  const totalInventory = data.inventory.reduce((sum, inv) => sum + inv.onhand, 0);
  const avgDailySales = calculateAverageDailySales();
  
  return avgDailySales > 0 ? Math.round(totalInventory / avgDailySales) : 45;
}

function calculateAverageDailySales() {
  const data = appState.data;
  if (data.sales.length === 0) return 0;
  
  const totalQuantity = data.sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const uniqueDates = new Set(data.sales.map(sale => sale.date));
  
  return uniqueDates.size > 0 ? totalQuantity / uniqueDates.size : 0;
}

function calculateForecastAccuracy() {
  // Simplified forecast accuracy calculation
  // In a real system, this would compare actual vs predicted values
  const salesVariability = calculateSalesVariability();
  return Math.max(75, Math.min(95, 90 - salesVariability));
}

function calculateSalesVariability() {
  const data = appState.data;
  if (data.sales.length < 2) return 5;
  
  const quantities = data.sales.map(sale => sale.quantity);
  const mean = quantities.reduce((sum, q) => sum + q, 0) / quantities.length;
  const variance = quantities.reduce((sum, q) => sum + Math.pow(q - mean, 2), 0) / quantities.length;
  const stdDev = Math.sqrt(variance);
  
  return (stdDev / mean) * 100; // Coefficient of variation as percentage
}

// Chart Management
function initializeCharts() {
  createForecastChart();
  createInventoryChart();
}

function updateCharts() {
  refreshCharts();
}

function refreshCharts() {
  createForecastChart();
  createInventoryChart();
}

function createForecastChart() {
  const ctx = document.getElementById('forecastChart');
  if (!ctx) return;
  
  if (appState.charts.forecast) {
    appState.charts.forecast.destroy();
  }
  
  const chartData = generateForecastData();
  
  appState.charts.forecast = new Chart(ctx, {
    type: 'line',
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: 'Actual Sales',
          data: chartData.actual,
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          borderWidth: 3,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#1FB8CD',
          pointBorderColor: '#1FB8CD',
          pointRadius: 5,
          pointHoverRadius: 7
        },
        {
          label: 'Forecasted',
          data: chartData.forecast,
          borderColor: '#FFC185',
          backgroundColor: 'rgba(255, 193, 133, 0.1)',
          borderWidth: 3,
          borderDash: [5, 5],
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#FFC185',
          pointBorderColor: '#FFC185',
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Sales Volume (Units)'
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Time Period'
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#1FB8CD',
          borderWidth: 1
        }
      },
      interaction: {
        mode: 'nearest',
        axis: 'x',
        intersect: false
      }
    }
  });
  
  updateElement('forecastInsights', generateForecastInsights());
}

function generateForecastData() {
  const data = appState.data;
  
  if (data.sales.length === 0) {
    return {
      labels: ['No Data Available'],
      actual: [0],
      forecast: [0]
    };
  }
  
  // Group sales by date
  const salesByDate = {};
  data.sales.forEach(sale => {
    if (!salesByDate[sale.date]) {
      salesByDate[sale.date] = 0;
    }
    salesByDate[sale.date] += sale.quantity;
  });
  
  const sortedDates = Object.keys(salesByDate).sort();
  const actualValues = sortedDates.map(date => salesByDate[date]);
  
  // Generate forecast using simple trend analysis
  const forecastData = generateSimpleForecast(actualValues);
  
  return {
    labels: [...sortedDates, 'Forecast +1', 'Forecast +2', 'Forecast +3'],
    actual: [...actualValues, null, null, null],
    forecast: [...Array(actualValues.length - 1).fill(null), 
                actualValues[actualValues.length - 1], 
                ...forecastData]
  };
}

function generateSimpleForecast(actualValues) {
  if (actualValues.length < 2) {
    return [actualValues[0] || 50, actualValues[0] || 50, actualValues[0] || 50];
  }
  
  // Calculate trend
  const n = actualValues.length;
  const sumX = (n * (n - 1)) / 2;
  const sumY = actualValues.reduce((sum, val) => sum + val, 0);
  const sumXY = actualValues.reduce((sum, val, i) => sum + (i * val), 0);
  const sumX2 = actualValues.reduce((sum, val, i) => sum + (i * i), 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Generate next 3 forecast points
  const forecast = [];
  for (let i = 1; i <= 3; i++) {
    const forecastValue = intercept + slope * (n - 1 + i);
    forecast.push(Math.max(0, Math.round(forecastValue)));
  }
  
  return forecast;
}

function generateForecastInsights() {
  const data = appState.data;
  if (data.sales.length === 0) {
    return 'Upload sales data to see trend analysis and forecasting. The system will automatically generate predictions based on historical patterns.';
  }
  
  const totalSales = data.sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const avgSales = totalSales / data.sales.length;
  const trend = calculateTrend(data.sales);
  
  return `Based on ${data.sales.length} sales records: Average daily sales is ${avgSales.toFixed(1)} units. Trend shows ${trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable'} demand pattern.`;
}

function calculateTrend(sales) {
  if (sales.length < 2) return 0;
  
  const quantities = sales.map(sale => sale.quantity);
  const n = quantities.length;
  const firstHalf = quantities.slice(0, Math.floor(n/2));
  const secondHalf = quantities.slice(Math.floor(n/2));
  
  const firstAvg = firstHalf.reduce((sum, q) => sum + q, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, q) => sum + q, 0) / secondHalf.length;
  
  return secondAvg - firstAvg;
}

function createInventoryChart() {
  const ctx = document.getElementById('inventoryChart');
  if (!ctx) return;
  
  if (appState.charts.inventory) {
    appState.charts.inventory.destroy();
  }
  
  const chartData = generateInventoryChartData();
  
  appState.charts.inventory = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartData.labels,
      datasets: [
        {
          label: 'On Hand',
          data: chartData.onhand,
          backgroundColor: '#1FB8CD',
          borderColor: '#1FB8CD',
          borderWidth: 1,
          borderRadius: 4,
          borderSkipped: false
        },
        {
          label: 'On Order',
          data: chartData.onorder,
          backgroundColor: '#FFC185',
          borderColor: '#FFC185',
          borderWidth: 1,
          borderRadius: 4,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      scales: {
        x: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Quantity (Units)'
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.1)'
          }
        },
        y: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#1FB8CD',
          borderWidth: 1
        }
      }
    }
  });
  
  updateElement('inventoryInsights', generateInventoryInsights());
}

function generateInventoryChartData() {
  const data = appState.data;
  
  if (data.inventory.length === 0) {
    return {
      labels: ['No Data'],
      onhand: [0],
      onorder: [0]
    };
  }
  
  const chartData = data.inventory.slice(0, 10).map(inv => {
    const sku = data.skus.find(s => s.id === inv.skuid);
    return {
      label: sku ? sku.name.substring(0, 20) + '...' : inv.skuid,
      onhand: inv.onhand,
      onorder: inv.onorder
    };
  });
  
  return {
    labels: chartData.map(item => item.label),
    onhand: chartData.map(item => item.onhand),
    onorder: chartData.map(item => item.onorder)
  };
}

function generateInventoryInsights() {
  const data = appState.data;
  if (data.inventory.length === 0) {
    return 'Current inventory positions for your products. Data updates automatically when you upload new inventory files.';
  }
  
  const totalOnHand = data.inventory.reduce((sum, inv) => sum + inv.onhand, 0);
  const totalOnOrder = data.inventory.reduce((sum, inv) => sum + inv.onorder, 0);
  const lowStockCount = identifyLowStockItems().length;
  
  return `Total inventory: ${totalOnHand} units on hand, ${totalOnOrder} units on order. ${lowStockCount > 0 ? `${lowStockCount} items need attention` : 'All items adequately stocked'}.`;
}

// Reports Section
function updateReportsSection() {
  updateInventoryTable();
  updateAlerts();
}

function updateInventoryTable() {
  const tableBody = document.getElementById('inventoryTableBody');
  if (!tableBody) return;
  
  const data = appState.data;
  
  if (data.inventory.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="no-data">
          <i class="fas fa-upload"></i>
          <span>Upload your data files to see detailed inventory analysis</span>
        </td>
      </tr>
    `;
    return;
  }
  
  const inventoryStatus = generateInventoryStatus();
  
  tableBody.innerHTML = inventoryStatus.map(item => `
    <tr>
      <td>${item.productName}</td>
      <td>${item.skuid}</td>
      <td>${item.onHand}</td>
      <td>${item.onOrder}</td>
      <td>${item.reorderPoint}</td>
      <td><span class="status-badge ${item.status.toLowerCase()}">${item.status}</span></td>
      <td>${item.actionRequired}</td>
    </tr>
  `).join('');
}

function generateInventoryStatus() {
  const data = appState.data;
  
  return data.inventory.map(inv => {
    const sku = data.skus.find(s => s.id === inv.skuid);
    const avgDailySales = calculateSKUDailySales(inv.skuid);
    const leadTime = sku ? sku.leadtime : 10;
    const reorderPoint = Math.max(5, Math.round(avgDailySales * leadTime * 1.2)); // 20% safety stock
    
    let status = 'OK';
    let actionRequired = 'Monitor';
    
    if (inv.onhand <= reorderPoint * 0.3) {
      status = 'CRITICAL';
      actionRequired = 'Order immediately';
    } else if (inv.onhand <= reorderPoint) {
      status = 'LOW';
      actionRequired = 'Schedule reorder';
    }
    
    return {
      productName: sku ? sku.name : 'Unknown Product',
      skuid: inv.skuid,
      onHand: inv.onhand,
      onOrder: inv.onorder,
      reorderPoint: reorderPoint,
      status: status,
      actionRequired: actionRequired
    };
  });
}

function calculateSKUDailySales(skuid) {
  const skuSales = appState.data.sales.filter(sale => sale.skuid === skuid);
  if (skuSales.length === 0) return 1;
  
  const totalQuantity = skuSales.reduce((sum, sale) => sum + sale.quantity, 0);
  const uniqueDates = new Set(skuSales.map(sale => sale.date));
  
  return uniqueDates.size > 0 ? totalQuantity / uniqueDates.size : 1;
}

function updateAlerts() {
  const alertsContainer = document.getElementById('activeAlerts');
  if (!alertsContainer) return;
  
  const alerts = generateAlerts();
  
  if (alerts.length === 0) {
    alertsContainer.innerHTML = `
      <div class="alert-item info">
        <i class="fas fa-check-circle"></i>
        <div class="alert-content">
          <div class="alert-title">All Systems Normal</div>
          <div class="alert-text">No critical alerts at this time. Your supply chain is operating smoothly.</div>
        </div>
      </div>
    `;
    return;
  }
  
  alertsContainer.innerHTML = alerts.map(alert => `
    <div class="alert-item ${alert.type}">
      <i class="fas fa-${alert.icon}"></i>
      <div class="alert-content">
        <div class="alert-title">${alert.title}</div>
        <div class="alert-text">${alert.message}</div>
      </div>
    </div>
  `).join('');
}

function generateAlerts() {
  const alerts = [];
  const lowStockItems = identifyLowStockItems();
  const kpis = calculateKPIs();
  
  // Low stock alerts
  lowStockItems.forEach(item => {
    if (item.status === 'CRITICAL') {
      alerts.push({
        type: 'critical',
        icon: 'exclamation-triangle',
        title: `Critical: ${item.productName}`,
        message: `Only ${item.onHand} units remaining. Immediate reorder required.`
      });
    } else if (item.status === 'LOW') {
      alerts.push({
        type: 'warning',
        icon: 'exclamation-circle',
        title: `Low Stock: ${item.productName}`,
        message: `${item.onHand} units remaining. Consider reordering soon.`
      });
    }
  });
  
  // Fill rate alert
  if (kpis.fillRate < 90) {
    alerts.push({
      type: 'warning',
      icon: 'chart-line',
      title: 'Fill Rate Below Target',
      message: `Current fill rate is ${kpis.fillRate.toFixed(1)}%. Target is 95%+.`
    });
  }
  
  return alerts.slice(0, 5); // Limit to 5 alerts
}

function identifyLowStockItems() {
  const inventoryStatus = generateInventoryStatus();
  return inventoryStatus.filter(item => item.status === 'LOW' || item.status === 'CRITICAL');
}

// AI Chat System
function initializeChat() {
  const sendButton = document.getElementById('sendChatButton');
  const chatInput = document.getElementById('chatInput');
  
  if (sendButton) {
    sendButton.addEventListener('click', sendChatMessage);
  }
  
  if (chatInput) {
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }
}

function initializeChatMessages() {
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;
  
  // Clear existing messages
  chatMessages.innerHTML = '';
  
  // Add welcome message
  addChatMessage(`Hello! I'm your AI Supply Chain Assistant. I can analyze your uploaded data and provide insights about:

• Inventory levels and reorder recommendations
• Sales trends and forecasting
• Top performing products
• Supply chain optimization opportunities
• KPI analysis and performance metrics

${appState.data.skus.length > 0 ? 'I can see you have data uploaded. What would you like to analyze?' : 'Upload your CSV files and I\'ll provide personalized insights!'}`, 'assistant');
}

function sendChatMessage() {
  const chatInput = document.getElementById('chatInput');
  if (!chatInput || !chatInput.value.trim()) return;
  
  const userMessage = chatInput.value.trim();
  addChatMessage(userMessage, 'user');
  chatInput.value = '';
  
  // Show typing indicator
  addTypingIndicator();
  
  // Generate AI response
  setTimeout(() => {
    removeTypingIndicator();
    const response = generateAIResponse(userMessage);
    addChatMessage(response, 'assistant');
  }, 1000 + Math.random() * 1000); // Realistic response time
}

function askQuestion(question) {
  const chatInput = document.getElementById('chatInput');
  if (chatInput) {
    chatInput.value = question;
    sendChatMessage();
  }
}

function addChatMessage(message, sender) {
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${sender}`;
  
  messageDiv.innerHTML = `
    <div class="message-avatar ${sender}">
      <i class="fas fa-${sender === 'assistant' ? 'robot' : 'user'}"></i>
    </div>
    <div class="message-content">${message}</div>
  `;
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
  const chatMessages = document.getElementById('chatMessages');
  if (!chatMessages) return;
  
  const typingDiv = document.createElement('div');
  typingDiv.className = 'chat-message assistant typing-indicator';
  typingDiv.innerHTML = `
    <div class="message-avatar assistant">
      <i class="fas fa-robot"></i>
    </div>
    <div class="message-content">
      <i class="fas fa-ellipsis-h"></i> Analyzing your data...
    </div>
  `;
  
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typingIndicator = document.querySelector('.typing-indicator');
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

function generateAIResponse(userMessage) {
  const message = userMessage.toLowerCase();
  const data = appState.data;
  
  // Check if data is available
  const hasData = data.skus.length > 0 && data.sales.length > 0 && data.inventory.length > 0;
  
  if (!hasData) {
    return `I'd love to help analyze that, but I need your data first! Please upload your CSV files (SKUs, Sales, and Inventory) and I'll provide detailed insights about your supply chain.

You can upload files by going to the Upload Data section. Once your data is uploaded, I'll be able to give you specific insights about your inventory, sales trends, and optimization opportunities.`;
  }
  
  // Analyze query intent and generate response
  if (message.includes('top selling') || message.includes('best selling') || message.includes('top product')) {
    return analyzeTopSellingProducts();
  }
  
  if (message.includes('reorder') || message.includes('low stock') || message.includes('need ordering')) {
    return analyzeReorderNeeds();
  }
  
  if (message.includes('sales trend') || message.includes('forecast') || message.includes('prediction')) {
    return analyzeSalesTrends();
  }
  
  if (message.includes('inventory') || message.includes('stock level') || message.includes('inventory value')) {
    return analyzeInventoryStatus();
  }
  
  if (message.includes('kpi') || message.includes('performance') || message.includes('metrics')) {
    return analyzeKPIPerformance();
  }
  
  if (message.includes('cost') || message.includes('value') || message.includes('investment')) {
    return analyzeInventoryInvestment();
  }
  
  if (message.includes('help') || message.includes('what can you do')) {
    return getHelpResponse();
  }
  
  // Default comprehensive analysis
  return generateComprehensiveAnalysis();
}

function analyzeTopSellingProducts() {
  const data = appState.data;
  const salesByProduct = {};
  
  data.sales.forEach(sale => {
    if (!salesByProduct[sale.skuid]) {
      salesByProduct[sale.skuid] = 0;
    }
    salesByProduct[sale.skuid] += sale.quantity;
  });
  
  const topProducts = Object.entries(salesByProduct)
    .map(([skuid, totalSales]) => {
      const sku = data.skus.find(s => s.id === skuid);
      return {
        skuid,
        name: sku ? sku.name : skuid,
        totalSales,
        revenue: sku ? totalSales * sku.cost : 0
      };
    })
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5);
  
  if (topProducts.length === 0) {
    return 'No sales data available to analyze top products.';
  }
  
  return `📈 **Top Selling Products Analysis:**

${topProducts.map((product, index) => 
    `${index + 1}. **${product.name}**
   • Total Sales: ${product.totalSales} units
   • Revenue Impact: ${formatCurrency(product.revenue)}
   • Performance: ${index === 0 ? 'Top performer' : index < 3 ? 'Strong seller' : 'Good performer'}`
  ).join('\n\n')}

**Insights:**
• Focus inventory investment on top 3 products
• These represent your core revenue drivers
• Consider promotional strategies for lower performers
• Monitor stock levels closely for top sellers`;
}

function analyzeReorderNeeds() {
  const lowStockItems = identifyLowStockItems();
  
  if (lowStockItems.length === 0) {
    return `✅ **Great news!** All your products are currently above their reorder points.

**Current Inventory Health:**
• No immediate reordering needed
• All stock levels are adequate
• Continue monitoring for future needs

**Recommendations:**
• Review reorder points monthly
• Consider seasonal demand patterns
• Maintain safety stock levels
• Monitor lead times for changes`;
  }
  
  const criticalItems = lowStockItems.filter(item => item.status === 'CRITICAL');
  const lowItems = lowStockItems.filter(item => item.status === 'LOW');
  
  return `⚠️ **Reorder Analysis:**

${criticalItems.length > 0 ? `🚨 **CRITICAL - Order Immediately:**
${criticalItems.map(item => 
    `• **${item.productName}**: ${item.onHand} units (Reorder at ${item.reorderPoint})`
  ).join('\n')}` : ''}

${lowItems.length > 0 ? `⚡ **LOW STOCK - Schedule Soon:**
${lowItems.map(item => 
    `• **${item.productName}**: ${item.onHand} units (Reorder at ${item.reorderPoint})`
  ).join('\n')}` : ''}

**Action Plan:**
1. Place orders for critical items immediately
2. Schedule reorders for low stock items
3. Review safety stock levels
4. Consider increasing order quantities for high-velocity items`;
}

function analyzeSalesTrends() {
  const data = appState.data;
  const trend = calculateTrend(data.sales);
  const avgSales = data.sales.reduce((sum, sale) => sum + sale.quantity, 0) / data.sales.length;
  const totalSales = data.sales.reduce((sum, sale) => sum + sale.quantity, 0);
  
  const forecastData = generateSimpleForecast(data.sales.map(s => s.quantity));
  const nextPeriodForecast = forecastData[0];
  
  return `📊 **Sales Trend Analysis:**

**Current Performance:**
• Total Sales Volume: ${totalSales} units
• Average Transaction Size: ${avgSales.toFixed(1)} units
• Total Transactions: ${data.sales.length}
• Trend Direction: ${trend > 5 ? '📈 Increasing' : trend < -5 ? '📉 Decreasing' : '➡️ Stable'}

**Forecast Insights:**
• Next Period Prediction: ${nextPeriodForecast} units
• Trend Strength: ${Math.abs(trend) > 10 ? 'Strong' : 'Moderate'}
• Forecast Confidence: ${calculateForecastAccuracy().toFixed(1)}%

**Recommendations:**
${trend > 5 ? '• Prepare for increased demand\n• Consider expanding inventory\n• Review supplier capacity' : 
  trend < -5 ? '• Monitor for demand decline\n• Consider promotional activities\n• Review inventory levels' :
  '• Maintain current stock levels\n• Monitor for pattern changes\n• Focus on operational efficiency'}`;
}

function analyzeInventoryStatus() {
  const data = appState.data;
  const totalValue = calculateTotalInventoryValue();
  const totalUnits = data.inventory.reduce((sum, inv) => sum + inv.onhand + inv.onorder, 0);
  const kpis = calculateKPIs();
  
  return `📦 **Inventory Status Report:**

**Portfolio Overview:**
• Total Value: ${formatCurrency(totalValue)}
• Total Units: ${totalUnits.toLocaleString()}
• Active SKUs: ${data.skus.length}
• Days of Inventory: ${kpis.daysInventory}

**Inventory Health:**
• Fill Rate: ${kpis.fillRate.toFixed(1)}%
• Stock Status: ${identifyLowStockItems().length === 0 ? '✅ All items well-stocked' : `⚠️ ${identifyLowStockItems().length} items need attention`}
• Investment Efficiency: ${totalValue > 50000 ? 'High-value portfolio' : 'Moderate investment level'}

**Key Insights:**
• Inventory represents ${kpis.daysInventory} days of coverage
• Current fill rate is ${kpis.fillRate >= 95 ? 'excellent' : 'needs improvement'}
• ${Math.round((data.inventory.reduce((sum, inv) => sum + inv.onorder, 0) / totalUnits) * 100)}% of total inventory is on order

**Optimization Opportunities:**
• Review slow-moving items for reduction
• Consider increasing safety stock for top sellers
• Monitor supplier lead times for improvements`;
}

function analyzeKPIPerformance() {
  const kpis = calculateKPIs();
  
  return `📊 **KPI Performance Dashboard:**

**Core Metrics:**
🎯 **Fill Rate: ${kpis.fillRate.toFixed(1)}%**
${kpis.fillRate >= 98 ? '✅ Excellent - Exceeding industry standards' :
  kpis.fillRate >= 95 ? '✅ Good - Meeting targets' :
  kpis.fillRate >= 90 ? '⚠️ Fair - Room for improvement' :
  '🚨 Below target - Immediate attention needed'}

📅 **Days of Inventory: ${kpis.daysInventory}**
${kpis.daysInventory <= 30 ? '⚡ Lean inventory - Monitor stockouts' :
  kpis.daysInventory <= 60 ? '✅ Balanced inventory levels' :
  '📈 High inventory - Consider optimization'}

💰 **Inventory Investment: ${formatCurrency(kpis.inventoryValue)}**
• Portfolio diversification across ${appState.data.skus.length} SKUs
• Average cost per SKU: ${formatCurrency(kpis.inventoryValue / appState.data.skus.length)}

📈 **Forecast Accuracy: ${kpis.forecastAccuracy.toFixed(1)}%**
${kpis.forecastAccuracy >= 90 ? '🎯 Excellent forecasting capability' :
  kpis.forecastAccuracy >= 80 ? '✅ Good predictive accuracy' :
  '⚠️ Forecasting needs improvement'}

**Overall Assessment:**
Your supply chain shows ${kpis.fillRate >= 95 && kpis.daysInventory <= 60 ? 'strong' : 'adequate'} performance with opportunities for optimization.`;
}

function analyzeInventoryInvestment() {
  const totalValue = calculateTotalInventoryValue();
  const data = appState.data;
  
  const valueByProduct = data.inventory.map(inv => {
    const sku = data.skus.find(s => s.id === inv.skuid);
    const value = sku ? (inv.onhand + inv.onorder) * sku.cost : 0;
    return {
      name: sku ? sku.name : inv.skuid,
      value: value,
      percentage: (value / totalValue) * 100,
      units: inv.onhand + inv.onorder
    };
  }).sort((a, b) => b.value - a.value);
  
  return `💰 **Inventory Investment Analysis:**

**Total Portfolio Value: ${formatCurrency(totalValue)}**

**Top Value Holdings:**
${valueByProduct.slice(0, 5).map((item, index) => 
    `${index + 1}. **${item.name}**
   • Value: ${formatCurrency(item.value)} (${item.percentage.toFixed(1)}%)
   • Units: ${item.units.toLocaleString()}`
  ).join('\n\n')}

**Investment Distribution:**
• Top 3 products represent ${valueByProduct.slice(0, 3).reduce((sum, item) => sum + item.percentage, 0).toFixed(1)}% of total value
• Average investment per SKU: ${formatCurrency(totalValue / data.skus.length)}
• Portfolio concentration: ${valueByProduct[0].percentage > 40 ? 'High' : valueByProduct[0].percentage > 25 ? 'Moderate' : 'Diversified'}

**Optimization Recommendations:**
• Monitor high-value items closely for demand changes
• Consider ABC analysis for inventory prioritization
• Review safety stock levels for expensive items
• Evaluate supplier payment terms for cash flow optimization`;
}

function getHelpResponse() {
  return `🤖 **AI Assistant Capabilities:**

I can analyze your supply chain data and provide insights on:

**📊 Inventory Management:**
• Current stock levels and reorder recommendations
• Inventory value and investment analysis
• ABC analysis and stock categorization

**📈 Sales & Forecasting:**
• Sales trend analysis and patterns
• Demand forecasting and predictions
• Product performance ranking

**⚡ Performance Metrics:**
• KPI analysis (fill rate, inventory turns, etc.)
• Supply chain health assessment
• Optimization opportunities

**🚨 Alerts & Recommendations:**
• Low stock alerts and reorder suggestions
• Performance improvement recommendations
• Cost optimization opportunities

**Try asking me:**
• "What are my top selling products?"
• "Which items need reordering?"
• "How is my inventory performance?"
• "Show me sales trends"
• "What's my total inventory value?"

Just type your question and I'll analyze your data to provide specific insights!`;
}

function generateComprehensiveAnalysis() {
  const kpis = calculateKPIs();
  const lowStockItems = identifyLowStockItems();
  const data = appState.data;
  
  return `🤖 **Comprehensive Supply Chain Analysis:**

**📊 Performance Overview:**
• Portfolio: ${data.skus.length} SKUs worth ${formatCurrency(kpis.inventoryValue)}
• Fill Rate: ${kpis.fillRate.toFixed(1)}% ${kpis.fillRate >= 95 ? '(Excellent)' : '(Needs Focus)'}
• Days of Inventory: ${kpis.daysInventory}
• Data Analyzed: ${data.sales.length} sales transactions

**🎯 Key Insights:**
• Inventory Health: ${lowStockItems.length === 0 ? 'All items well-stocked ✅' : `${lowStockItems.length} items need attention ⚠️`}
• Sales Performance: Based on ${data.sales.length} transactions
• Investment Efficiency: ${kpis.inventoryValue > 50000 ? 'High-value' : 'Moderate'} inventory portfolio

**🚀 Priority Actions:**
${lowStockItems.length > 0 ? `1. Address ${lowStockItems.length} low stock items` : '1. Monitor stock levels regularly'}
${kpis.fillRate < 95 ? '2. Improve fill rate through better forecasting' : '2. Maintain excellent service levels'}
3. Continue data collection for enhanced accuracy
4. Review supplier performance and lead times

**💡 Optimization Opportunities:**
• Implement ABC analysis for inventory prioritization
• Consider safety stock optimization
• Enhance demand forecasting accuracy
• Evaluate supplier consolidation opportunities

This analysis updates automatically as you upload new data. What specific area would you like me to explore further?`;
}

// Settings Management
function initializeSettings() {
  const darkModeToggle = document.getElementById('darkModeToggle');
  const notificationsToggle = document.getElementById('notificationsToggle');
  const autoRefreshToggle = document.getElementById('autoRefreshToggle');
  
  if (darkModeToggle) {
    darkModeToggle.addEventListener('change', (e) => {
      appState.settings.darkMode = e.target.checked;
      toggleDarkMode(e.target.checked);
    });
  }
  
  if (notificationsToggle) {
    notificationsToggle.addEventListener('change', (e) => {
      appState.settings.notifications = e.target.checked;
      showNotification(`Notifications ${e.target.checked ? 'enabled' : 'disabled'}`, 'info');
    });
  }
  
  if (autoRefreshToggle) {
    autoRefreshToggle.addEventListener('change', (e) => {
      appState.settings.autoRefresh = e.target.checked;
      if (e.target.checked) {
        startAutoRefresh();
      } else {
        stopAutoRefresh();
      }
      showNotification(`Auto-refresh ${e.target.checked ? 'enabled' : 'disabled'}`, 'info');
    });
  }
}

function toggleDarkMode(enabled) {
  document.documentElement.setAttribute('data-color-scheme', enabled ? 'dark' : 'light');
  showNotification(`Dark mode ${enabled ? 'enabled' : 'disabled'}`, 'info');
}

function updateSettingsStats() {
  updateElement('settingsSkuCount', appState.data.skus.length.toString());
  updateElement('settingsSalesCount', appState.data.sales.length.toString());
  updateElement('settingsInventoryCount', appState.data.inventory.length.toString());
}

function clearAllData() {
  if (confirm('Are you sure you want to clear all uploaded data? This action cannot be undone.')) {
    appState.data = {
      skus: [],
      sales: [],
      inventory: [],
      uploadStatus: { skus: false, sales: false, inventory: false }
    };
    
    // Reset upload areas
    const uploadAreas = document.querySelectorAll('.upload-area');
    uploadAreas.forEach(area => {
      area.classList.remove('success', 'error');
      const uploadText = area.querySelector('.upload-text span');
      if (uploadText) {
        uploadText.textContent = 'Click to upload or drag & drop your CSV file';
      }
    });
    
    // Update all sections
    loadSampleData();
    updateAllSections();
    
    // Show upload banner
    const banner = document.getElementById('uploadStatusBanner');
    if (banner) {
      banner.style.display = 'flex';
    }
    
    showNotification('All data cleared successfully', 'success');
  }
}

// Auto-refresh functionality
let autoRefreshInterval = null;

function startAutoRefresh() {
  if (autoRefreshInterval) return;
  
  autoRefreshInterval = setInterval(() => {
    updateAllSections();
    console.log('Auto-refresh: Data updated');
  }, 300000); // 5 minutes
}

function stopAutoRefresh() {
  if (autoRefreshInterval) {
    clearInterval(autoRefreshInterval);
    autoRefreshInterval = null;
  }
}

// Report Generation
function refreshInventoryTable() {
  updateInventoryTable();
  showNotification('Inventory table refreshed', 'info');
}

function downloadInventoryReport() {
  const data = appState.data;
  if (data.inventory.length === 0) {
    showNotification('No inventory data available to download', 'warning');
    return;
  }
  
  const inventoryStatus = generateInventoryStatus();
  const csvContent = convertToCSV(inventoryStatus);
  downloadCSV(csvContent, 'inventory_report.csv');
  showNotification('Inventory report downloaded successfully!', 'success');
}

function convertToCSV(data) {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => `"${row[header]}"`).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
}

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

// Notification System
function showNotification(message, type = 'info') {
  if (!appState.settings.notifications) return;
  
  const container = document.getElementById('notificationContainer');
  if (!container) return;
  
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  const iconMap = {
    success: 'check-circle',
    error: 'exclamation-circle',
    warning: 'exclamation-triangle',
    info: 'info-circle'
  };
  
  notification.innerHTML = `
    <i class="fas fa-${iconMap[type]}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);
  
  // Remove after delay
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (container.contains(notification)) {
        container.removeChild(notification);
      }
    }, 300);
  }, 4000);
}

// Utility Functions
function updateElement(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

function formatNumber(number) {
  return new Intl.NumberFormat('en-US').format(number);
}

// Global Functions for HTML onclick handlers
window.showSection = showSection;
window.askQuestion = askQuestion;
window.refreshInventoryTable = refreshInventoryTable;
window.downloadInventoryReport = downloadInventoryReport;
window.clearAllData = clearAllData;

// Handle window resize for charts
window.addEventListener('resize', () => {
  if (appState.charts.forecast) {
    appState.charts.forecast.resize();
  }
  if (appState.charts.inventory) {
    appState.charts.inventory.resize();
  }
});

// Prevent form submission on enter in chat
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'chatInput') {
    e.preventDefault();
  }
});

console.log('AI Supply Chain Optimizer loaded successfully');