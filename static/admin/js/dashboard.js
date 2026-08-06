/**
 * Dashboard Analytics Charts
 */

document.addEventListener('DOMContentLoaded', function() {
    // Shared Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: { size: 13, family: "'Plus Jakarta Sans', sans-serif" },
                bodyFont: { size: 12, family: "'Plus Jakarta Sans', sans-serif" },
                cornerRadius: 8,
                displayColors: false
            }
        }
    };

    // 1. Sales Analytics Chart (Area Chart)
    const ctxSales = document.getElementById('salesChart');
    let salesChart;
    if (ctxSales) {
        const gradient = ctxSales.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(67, 97, 238, 0.5)');
        gradient.addColorStop(1, 'rgba(67, 97, 238, 0.05)');

        salesChart = new Chart(ctxSales, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Revenue',
                    data: [12000, 19000, 15000, 22000, 18000, 28000, 25000, 32000, 29000, 36000, 34000, 42000],
                    borderColor: '#4361ee',
                    backgroundColor: gradient,
                    borderWidth: 2,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#4361ee',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                ...commonOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)',
                            drawBorder: false
                        },
                        ticks: {
                            maxTicksLimit: 6,
                            callback: function(value) { return '$' + value / 1000 + 'k'; },
                            font: { size: window.innerWidth < 576 ? 10 : 12 }
                        }
                    },
                    x: {
                        grid: { display: false, drawBorder: false },
                        ticks: {
                            maxTicksLimit: window.innerWidth < 576 ? 6 : 12,
                            font: { size: window.innerWidth < 576 ? 10 : 12 }
                        }
                    }
                }
            }
        });
    }

    // 2. Revenue By Category (Doughnut Chart)
    const ctxCategory = document.getElementById('categoryChart');
    let categoryChart;
    if (ctxCategory) {
        categoryChart = new Chart(ctxCategory, {
            type: 'doughnut',
            data: {
                labels: ['Electronics', 'Clothing', 'Home & Garden', 'Accessories'],
                datasets: [{
                    data: [45, 25, 20, 10],
                    backgroundColor: ['#4361ee', '#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                ...commonOptions,
                cutout: '75%',
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: window.innerWidth < 576 ? 10 : 20,
                            font: { family: "'Plus Jakarta Sans', sans-serif", size: window.innerWidth < 576 ? 10 : 12 }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.raw + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Function to update chart colors for Dark Mode
    window.updateChartColors = function(isDark) {
        const textColor = isDark ? '#94a3b8' : '#64748b';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

        if (salesChart) {
            salesChart.options.scales.x.ticks.color = textColor;
            salesChart.options.scales.y.ticks.color = textColor;
            salesChart.options.scales.y.grid.color = gridColor;
            salesChart.update();
        }

        if (categoryChart) {
            categoryChart.options.plugins.legend.labels.color = textColor;
            categoryChart.update();
        }
    };
    
    // Initial color check based on dark mode class
    if (document.body.classList.contains('dark-mode')) {
        window.updateChartColors(true);
    }
});
