// Popup script - handles UI interactions

let allImages = [];
let selectedImages = new Set();

// Get DOM elements
const scanBtn = document.getElementById('scanBtn');
const selectAllBtn = document.getElementById('selectAllBtn');
const deselectAllBtn = document.getElementById('deselectAllBtn');
const downloadBtn = document.getElementById('downloadBtn');
const imageContainer = document.getElementById('imageContainer');
const selectedCount = document.getElementById('selectedCount');
const imageCount = document.getElementById('imageCount');
const statusDiv = document.getElementById('status');

// Event listeners
scanBtn.addEventListener('click', scanPage);
selectAllBtn.addEventListener('click', selectAll);
deselectAllBtn.addEventListener('click', deselectAll);
downloadBtn.addEventListener('click', downloadSelected);

async function scanPage() {
  showStatus('Scanning page for images...', 'info');
  scanBtn.disabled = true;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.tabs.sendMessage(tab.id, { action: 'scanImages' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus('Error: Please refresh the page and try again', 'error');
        scanBtn.disabled = false;
        return;
      }

      if (response && response.images) {
        allImages = response.images;
        selectedImages.clear();

        if (allImages.length === 0) {
          showStatus('No images found on this page', 'error');
          imageContainer.innerHTML = '<p class="placeholder">No images found. Try a different page.</p>';
        } else {
          showStatus(`Found ${allImages.length} images!`, 'success');
          displayImages();
          selectAllBtn.disabled = false;
          deselectAllBtn.disabled = false;
        }
      }

      scanBtn.disabled = false;
    });
  } catch (error) {
    showStatus('Error scanning page: ' + error.message, 'error');
    scanBtn.disabled = false;
  }
}

function displayImages() {
  imageContainer.innerHTML = '';
  imageCount.textContent = `Found ${allImages.length} images`;

  const grid = document.createElement('div');
  grid.className = 'image-grid';

  allImages.forEach((img, index) => {
    const item = document.createElement('div');
    item.className = 'image-item';
    item.dataset.index = index;

    const imgElement = document.createElement('img');
    imgElement.src = img.url;
    imgElement.alt = img.alt;
    imgElement.loading = 'lazy';

    // Handle image load errors
    imgElement.onerror = () => {
      imgElement.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="140" height="140"%3E%3Crect fill="%23ddd" width="140" height="140"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23999"%3EError%3C/text%3E%3C/svg%3E';
    };

    const checkbox = document.createElement('div');
    checkbox.className = 'checkbox';
    checkbox.innerHTML = '✓';

    const info = document.createElement('div');
    info.className = 'image-info';
    info.textContent = `${img.width} × ${img.height}`;

    item.appendChild(imgElement);
    item.appendChild(checkbox);
    item.appendChild(info);

    item.addEventListener('click', () => toggleImage(index));

    grid.appendChild(item);
  });

  imageContainer.appendChild(grid);
  updateSelectedCount();
}

function toggleImage(index) {
  const item = document.querySelector(`.image-item[data-index="${index}"]`);

  if (selectedImages.has(index)) {
    selectedImages.delete(index);
    item.classList.remove('selected');
  } else {
    selectedImages.add(index);
    item.classList.add('selected');
  }

  updateSelectedCount();
}

function selectAll() {
  selectedImages.clear();
  allImages.forEach((_, index) => {
    selectedImages.add(index);
  });

  document.querySelectorAll('.image-item').forEach(item => {
    item.classList.add('selected');
  });

  updateSelectedCount();
}

function deselectAll() {
  selectedImages.clear();

  document.querySelectorAll('.image-item').forEach(item => {
    item.classList.remove('selected');
  });

  updateSelectedCount();
}

function updateSelectedCount() {
  const count = selectedImages.size;
  selectedCount.textContent = count;
  downloadBtn.disabled = count === 0;
}

async function downloadSelected() {
  if (selectedImages.size === 0) return;

  downloadBtn.disabled = true;
  showStatus(`Downloading ${selectedImages.size} images...`, 'info');

  const imagesToDownload = Array.from(selectedImages).map(index => allImages[index]);

  try {
    chrome.runtime.sendMessage(
      {
        action: 'downloadImages',
        images: imagesToDownload
      },
      (response) => {
        if (response && response.success) {
          showStatus(`Successfully downloaded ${selectedImages.size} images!`, 'success');
          setTimeout(() => {
            deselectAll();
            downloadBtn.disabled = false;
          }, 2000);
        } else {
          showStatus('Download failed. Please try again.', 'error');
          downloadBtn.disabled = false;
        }
      }
    );
  } catch (error) {
    showStatus('Error downloading images: ' + error.message, 'error');
    downloadBtn.disabled = false;
  }
}

function showStatus(message, type = 'info') {
  statusDiv.textContent = message;
  statusDiv.className = `status show ${type}`;

  if (type === 'success') {
    setTimeout(() => {
      statusDiv.classList.remove('show');
    }, 3000);
  }
}
