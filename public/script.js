const socket = io();
let statusChart;

function initChart() {
  const ctx = document.getElementById('statusChart').getContext('2d');
  statusChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Inside', 'Outside'],
      datasets: [{
        data: [0, 0],
        backgroundColor: ['#28a745', '#dc3545'],
        borderWidth: 1,
        borderColor: '#333'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#ffffff'
          }
        }
      }
    }
  });
}

function updateChart(students) {
  const inCount = students.filter(s => s.status === 'in').length;
  const outCount = students.filter(s => s.status === 'out').length;
  statusChart.data.datasets[0].data = [inCount, outCount];
  statusChart.update();
}

socket.on('update-students', (students) => {
  const container = document.getElementById('studentCards');
  if (container) {
    container.innerHTML = '';
    students.forEach(student => {
      const col = document.createElement('div');
      col.className = 'col-md-4 mb-3';
      col.innerHTML = `
        <div class="card ${student.status === 'in' ? 'status-in' : 'status-out'}">
          <div class="card-body">
            <h5 class="card-title"><i class="fas fa-user"></i> ${student.name}</h5>
            <p class="card-text">
              <strong>ID:</strong> ${student.id}<br>
              <strong>Status:</strong> <span class="badge ${student.status === 'in' ? 'bg-success' : 'bg-danger'}">${student.status.toUpperCase()}</span><br>
              <strong>Last Scan:</strong> ${student.lastScan || 'N/A'}
            </p>
          </div>
        </div>
      `;
      container.appendChild(col);
    });
  }

  updateChart(students);
});

socket.on('rfid-scan', (data) => {
  const alertsDiv = document.getElementById('alerts');
  if (alertsDiv) {
    const alertItem = document.createElement('div');
    alertItem.className = 'list-group-item alert-card';
    alertItem.innerHTML = `
      <div class="d-flex w-100 justify-content-between">
        <h6 class="mb-1"><i class="fas fa-info-circle"></i> ${data.alert}</h6>
        <small>${data.timestamp}</small>
      </div>
      <p class="mb-1">Gate: ${data.gate}</p>
    `;
    alertsDiv.insertBefore(alertItem, alertsDiv.firstChild);

    // Keep only the last 10 alerts
    while (alertsDiv.children.length > 10) {
      alertsDiv.removeChild(alertsDiv.lastChild);
    }
  }
});

// Initialize chart on page load if element exists
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('statusChart')) {
    initChart();
  }
});