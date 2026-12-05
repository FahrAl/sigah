const addedTools = {
  merge: ['دمج PDF', 'اجمع عدة ملفات PDF واختر ترتيبها.', 'organize', '.pdf', 20, 'PDF'],
  extract: ['استخراج صفحات PDF', 'احفظ صفحات محددة من ملف PDF.', 'organize', '.pdf', 1, 'PDF'],
  split: ['تقسيم PDF', 'قسّم الملف إلى مستندات مستقلة حسب النطاقات.', 'organize', '.pdf', 1, 'ZIP'],
  organize: ['تنظيم صفحات PDF', 'رتّب الصفحات أو احذفها أو دوّرها.', 'organize', '.pdf', 1, 'PDF'],
  number: ['ترقيم الصفحات', 'أضف أرقامًا للصفحات وحدّد موضعها.', 'edit', '.pdf', 1, 'PDF'],
  watermark: ['إضافة علامة مائية', 'أضف نصًا أو شعارًا شفافًا إلى الصفحات.', 'edit', '.pdf', 1, 'PDF'],
  'compress-image': ['ضغط الصور', 'قلّل حجم صور JPG وPNG وWebP.', 'compress', '.jpg,.jpeg,.png,.webp', 20, 'IMG'],
  ocr: ['استخراج النص OCR', 'استخرج النص العربي والإنجليزي من صورة أو PDF ممسوح.', 'ocr', '.pdf,.jpg,.jpeg,.png,.webp', 1, 'TXT']
};
const categories = {
  all: 'الكل', convert: 'تحويل الملفات', compress: 'ضغط الملفات',
  organize: 'تنظيم صفحات PDF', edit: 'تعديل PDF', ocr: 'استخراج النص'
};
const grid = document.querySelector('.tools-grid');
for (const [key, [label, description, group, accept, max, icon]] of Object.entries(addedTools)) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'tool-card';
  Object.assign(card.dataset, { tool: key, label, group, accept, multiple: String(max > 1), color: '#28507b' });
  card.innerHTML = '<span class="tool-icon blue" aria-hidden="true"><b></b></span><span class="tool-text"><strong></strong><small></small></span>';
  card.querySelector('b').replaceWith(document.createTextNode(icon));
  card.querySelector('strong').textContent = label;
  card.querySelector('small').textContent = description;
  grid.append(card);
}
const tools=document.querySelectorAll('.tool-card'),workspace=document.getElementById('workspace'),title=document.getElementById('workspaceTitle'),input=document.getElementById('fileInput'),drop=document.getElementById('dropzone'),fileState=document.getElementById('fileState'),convert=document.getElementById('convertBtn'),toast=document.getElementById('toast');let current=tools[0],files=[];
const options = document.getElementById('toolOptions');
for (const [key, label] of Object.entries(categories)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-pressed', String(key === 'all'));
  button.addEventListener('click', () => {
    for (const filter of button.parentElement.children) filter.setAttribute('aria-pressed', String(filter === button));
    for (const card of tools) {
      const group = card.dataset.group || (card.dataset.tool === 'compress' ? 'compress' : 'convert');
      card.hidden = key !== 'all' && group !== key;
    }
  });
  document.getElementById('toolFilters').append(button);
}
const hints={
  'word-pdf':'ملف DOCX واحد، حتى 25 ميجابايت. يتحول النص إلى صفحات مصوّرة.',
  'pdf-word':'ملف PDF واحد، حتى 25 ميجابايت و100 صفحة. يدعم النص القابل للتحديد.',
  'compress':'ملف PDF واحد، حتى 25 ميجابايت و100 صفحة. قد يتأثر الوضوح والبحث.',
  'images-pdf':'حتى 20 صورة بصيغة JPG أو PNG أو WEBP، بحد 25 ميجابايت لكل صورة.',
  'pdf-images':'ملف PDF واحد، حتى 25 ميجابايت و100 صفحة. النتيجة صور JPG داخل ZIP.'
};
const toolRoute = new URLSearchParams(location.search).get('tool');
const routedTool = [...tools].find(card => card.dataset.tool === toolRoute);
for (const card of tools) {
  card.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('tool', card.dataset.tool);
    url.hash = '';
    location.assign(url);
  });
}
document.getElementById('closeWorkspace').onclick = () => workspace.classList.remove('open');
document.getElementById('removeFile').onclick = reset;

if (routedTool) {
  const page = document.getElementById('toolPage');
  document.body.classList.add('is-tool-page');
  page.hidden = false;
  document.getElementById('toolPageTitle').textContent = routedTool.dataset.label;
  document.getElementById('toolPageDescription').textContent = routedTool.querySelector('.tool-text small').textContent;
  document.getElementById('toolPageWorkspace').append(workspace);
  document.title = routedTool.dataset.label + ' | صيغة';
  current = routedTool;
  input.accept = current.dataset.accept;
  input.multiple = current.dataset.multiple === 'true';
  title.textContent = current.dataset.label;
  document.getElementById('fileHint').textContent = hints[toolRoute] ||
    (toolRoute === 'ocr' ? 'صورة أو PDF حتى 10 صفحات. 25 ميجابايت لكل ملف.' :
      toolRoute === 'compress-image' ? 'حتى 20 صورة JPG أو PNG أو WebP، و25 ميجابايت لكل صورة.' :
      toolRoute === 'merge' ? 'من ملفين إلى 20 ملف PDF، و25 ميجابايت لكل ملف.' : 'ملف PDF واحد حتى 100 صفحة و25 ميجابايت.');
  document.getElementById('chooseFileLabel').textContent = ({
    'word-pdf': 'اختر ملف Word',
    'images-pdf': 'اختر الصور',
    'compress-image': 'اختر الصور',
    ocr: 'اختر صورة أو PDF',
    merge: 'اختر ملفات PDF'
  })[toolRoute] || 'اختر ملف PDF';
  workspace.classList.add('open');
  document.querySelectorAll('a.brand').forEach(link => { link.href = './'; });
  for (const link of document.querySelectorAll('.nav-links a')) {
    link.setAttribute('href', './' + link.getAttribute('href'));
  }
}
function reset(){files=[];input.value='';drop.hidden=false;fileState.hidden=true;options.hidden=true;convert.disabled=true;document.getElementById('progressBar').style.width='0'}
function showToast(msg){toast.textContent=msg;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3000)}
function receive(list) {
  const chosen = [...list];
  if (!chosen.length) return;
  const mode = current.dataset.tool;
  const images = mode === 'images-pdf' || mode === 'compress-image';
  const formats = (addedTools[mode]?.[3] || (images ? '.jpg,.jpeg,.png,.webp' : mode === 'word-pdf' ? '.docx' : '.pdf')).split(',');
  const maximum = addedTools[mode]?.[4] || (images ? 20 : 1);
  let error;
  if (chosen.length > maximum || (mode === 'merge' && chosen.length < 2)) {
    error = mode === 'merge' ? 'اختر من ملفين إلى 20 ملف PDF.' : images ? 'اختر حتى 20 صورة.' : 'اختر ملفًا واحدًا لهذه الأداة.';
  } else if (chosen.some(file => !formats.some(format => file.name.toLowerCase().endsWith(format)))) {
    error = 'الصيغ المقبولة: ' + formats.map(format => format.slice(1).toUpperCase()).join('، ');
  } else if (chosen.some(file => file.size === 0 || file.size > 25 * 1024 * 1024)) {
    error = 'اختر ملفات غير فارغة بحجم لا يتجاوز 25 ميجابايت لكل ملف.';
  }
  if (error) {
    input.value = '';
    showToast(error);
    return;
  }
  clearDownload();
  files = chosen;
  drop.hidden = true;
  fileState.hidden = false;
  document.getElementById('fileName').textContent = files.length > 1 ? files.length + ' ملفات محددة' : files[0].name;
  document.getElementById('fileSize').textContent = formatSize(files.reduce((size, file) => size + file.size, 0));
  const badge = document.getElementById('fileBadge');
  badge.textContent = images ? 'IMG' : files[0].name.split('.').pop().toUpperCase();
  badge.style.background = current.dataset.color;
  configureOptions(mode, files);
  convert.disabled = false;
}
function formatSize(n){return n<1024*1024?`${(n/1024).toFixed(1)} كيلوبايت`:`${(n/1024/1024).toFixed(1)} ميجابايت`}
input.addEventListener('change',e=>receive(e.target.files));['dragenter','dragover'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.add('drag')}));['dragleave','drop'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('drag')}));drop.addEventListener('drop',e=>receive(e.dataTransfer.files));
const dialog = document.getElementById('conversionDialog');
const download = document.getElementById('conversionDownload');
const savedDownload = document.getElementById('savedDownload');
const newFile = document.getElementById('newFile');
const dialogTitle = document.getElementById('conversionTitle');
const dialogMessage = document.getElementById('conversionMessage');
const dialogClose = dialog.querySelector('.dialog-close');
const ring = document.getElementById('conversionRing');
const resultIcon = document.getElementById('conversionResult');
const percentLabel = document.getElementById('conversionPercent');

function updateProgress(progress) {
  const value = Math.round(progress);
  ring.style.setProperty('--progress', value + '%');
  ring.setAttribute('aria-valuenow', value);
  percentLabel.textContent = value.toLocaleString('ar') + '٪';
}

dialog.addEventListener('cancel', event => {
  if (running) event.preventDefault();
});
dialog.addEventListener('close', () => {
  if (outputFile) {
    savedDownload.focus({ preventScroll: true });
  }
});
newFile.addEventListener('click', () => input.click());

let running = false;
let outputFile;
const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function shareableDownload() {
  return isAppleMobile && outputFile && typeof navigator.share === 'function' &&
    navigator.canShare?.({ files: [outputFile] });
}

async function saveOnAppleMobile(event) {
  if (!shareableDownload()) return;
  event.preventDefault();
  try {
    await navigator.share({ files: [outputFile] });
  } catch (error) {
    if (error.name !== 'AbortError') {
      const message = 'تعذر فتح خيارات الحفظ. جرّب فتح صيغة في Safari.';
      dialogMessage.textContent = message;
      document.getElementById('statusText').textContent = message;
    }
  }
}
download.addEventListener('click', saveOnAppleMobile);
savedDownload.addEventListener('click', saveOnAppleMobile);

function clearDownload() {
  outputFile = undefined;
  if (download.hasAttribute('href')) URL.revokeObjectURL(download.href);
  download.removeAttribute('href');
  download.hidden = true;
  savedDownload.removeAttribute('href');
  savedDownload.hidden = true;
  newFile.hidden = true;
  convert.style.display = '';
  document.getElementById('statusText').textContent = 'جاهز للمعالجة';
}
tools.forEach(card => card.addEventListener('click', clearDownload));
document.getElementById('removeFile').addEventListener('click', clearDownload);
document.getElementById('closeWorkspace').addEventListener('click', () => {
  reset();
  clearDownload();
});

convert.addEventListener('click', async () => {
  if (!files.length || running) return;
  const mode = current.dataset.tool;
  const batch = files;
  clearDownload();
  running = true;
  convert.disabled = true;
  const status = document.getElementById('statusText');
  const bar = document.getElementById('progressBar');
  bar.style.width = '0';
  status.textContent = 'جارٍ معالجة الملف في متصفحك…';
  dialogTitle.textContent = 'جارٍ تحويل الملف';
  dialogMessage.textContent = batch.length > 1 ? batch.length + ' ملفات' : batch[0].name;
  dialogClose.disabled = true;
  ring.hidden = false;
  resultIcon.hidden = true;
  updateProgress(0);
  dialog.showModal();
  dialogTitle.focus();
  try {
    const result = addedTools[mode]
      ? await processAdditional(mode, batch, updateProgress)
      : await processFiles(mode, batch, updateProgress);
    const { blob, extension, message } = result;
    if (files !== batch) return;
    const filename = batch[0].name.replace(/\.[^.]+$/, '') + '-sighah.' + extension;
    outputFile = new File([blob], filename, { type: blob.type });
    // Keep the real MIME type for native sharing and request a download for anchor fallback.
    download.href = URL.createObjectURL(new Blob([outputFile], { type: 'application/octet-stream' }));
    download.download = filename;
    download.textContent = shareableDownload() ? 'حفظ الملف' : 'تنزيل الملف';
    savedDownload.href = download.href;
    savedDownload.download = filename;
    savedDownload.textContent = download.textContent;
    savedDownload.hidden = false;
    newFile.hidden = false;
    updateProgress(100);
    ring.hidden = true;
    resultIcon.textContent = '✓';
    resultIcon.dataset.state = 'success';
    resultIcon.hidden = false;
    dialogTitle.textContent = 'ملفك جاهز!';
    download.hidden = false;
    convert.style.display = 'none';
    bar.style.width = '100%';
    status.textContent = [message || 'الملف جاهز للتنزيل',
      shareableDownload() ? 'اختر «حفظ في الملفات» من قائمة المشاركة.' : ''].filter(Boolean).join(' ');
    dialogMessage.textContent = status.textContent;
  } catch (error) {
    if (files === batch) {
      status.textContent = error.arabic || 'تحقق من الملف واتصال الإنترنت ثم حاول مجدداً.';
      dialogTitle.textContent = 'تعذّر تحويل الملف';
      dialogMessage.textContent = status.textContent;
      ring.hidden = true;
      resultIcon.textContent = '!';
      resultIcon.dataset.state = 'error';
      resultIcon.hidden = false;
    }
  } finally {
    running = false;
    dialogClose.disabled = false;
    convert.disabled = !files.length;
  }
});

const libraries = new Map();
const cdn = 'https://cdn.jsdelivr.net/npm/';
function library(globalName, path) {
  if (!libraries.has(globalName)) {
    libraries.set(globalName, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = cdn + path;
      script.onload = () => window[globalName] ? resolve(window[globalName]) : reject(new Error('Missing library'));
      script.onerror = reject;
      document.head.append(script);
    }).catch(error => {
      libraries.delete(globalName);
      throw error;
    }));
  }
  return libraries.get(globalName);
}

function canvasBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas encoding failed')), 'image/jpeg', 0.78);
  });
}

async function addImage(pdf, bytes, width, height) {
  const image = await pdf.embedJpg(bytes);
  const page = pdf.addPage([width, height]);
  page.drawImage(image, { x: 0, y: 0, width, height });
}

const pdfResult = async pdf => ({
  blob: new Blob([await pdf.save()], { type: 'application/pdf' }),
  extension: 'pdf'
});

function option(label, name, attributes) {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const field = document.createElement(attributes.tag || 'input');
  for (const [key, value] of Object.entries(attributes)) if (key !== 'tag') field[key] = value;
  field.id = name;
  wrapper.append(field);
  options.append(wrapper);
  return field;
}

function selectOption(label, name, choices) {
  const field = option(label, name, { tag: 'select' });
  for (const [value, text] of choices) field.add(new Option(text, value));
}

function configureOptions(mode, batch) {
  options.replaceChildren();
  if (mode === 'ocr' && !/\.pdf$/i.test(batch[0].name)) {
    const hint = document.createElement('p');
    hint.textContent = 'اسحب إطارًا حول النص المطلوب. بدون إطار، تُقرأ الصورة كاملة.';
    const preview = document.createElement('canvas');
    preview.className = 'ocr-preview';
    preview.setAttribute('aria-label', 'معاينة الصورة لتحديد منطقة قراءة النص');
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'new-file-btn';
    clear.textContent = 'قراءة الصورة كاملة';
    clear.hidden = true;
    options.append(hint, preview, clear);
    setupOcrCrop(batch[0], preview, clear).catch(() => {
      if (preview.isConnected) {
        preview.remove();
        hint.textContent = 'تعذرت معاينة الصورة.';
      }
    });
  }
  if (mode === 'merge') {
    const list = document.createElement('ol');
    for (const file of batch) {
      const row = document.createElement('li');
      row.textContent = file.name;
      list.append(row);
    }
    options.append(list);
    option('ترتيب الملفات حسب القائمة', 'pageOrder', { value: batch.map((_, i) => i + 1).join(',') });
  }
  if (mode === 'split') option('النطاقات، مثال: 1-3، 4-6. اتركه فارغًا لفصل كل صفحة', 'pageOrder', { placeholder: '1-3، 4-6' });
  if (mode === 'extract' || mode === 'organize') {
    option('الصفحات بالترتيب المطلوب، مثال: 3، 1-2', 'pageOrder', { placeholder: '3، 1-2' });
    if (mode === 'organize') selectOption('تدوير الصفحات المختارة', 'rotation', [['0', 'بدون تدوير'], ['90', '90°'], ['180', '180°'], ['270', '270°']]);
  }
  if (mode === 'number') option('رقم البداية', 'startNumber', { type: 'number', min: 0, max: 999999, value: 1 });
  if (mode === 'watermark') {
    option('نص العلامة المائية', 'watermarkText', { maxLength: 100 });
    option('أو اختر شعار JPG أو PNG أو WebP', 'watermarkLogo', { type: 'file', accept: '.jpg,.jpeg,.png,.webp' });
    option('الشفافية (%)', 'watermarkOpacity', { type: 'number', min: 5, max: 100, value: 30 });
  }
  if (mode === 'number' || mode === 'watermark') selectOption('الموضع', 'placement', [
    ['center', mode === 'number' ? 'أسفل الوسط' : 'وسط الصفحة'], ['right', 'أسفل اليمين'], ['left', 'أسفل اليسار']
  ]);
  if (mode === 'compress-image') option('جودة JPG (%)', 'imageQuality', { type: 'number', min: 10, max: 95, value: 65 });
  options.hidden = !options.childElementCount;
}

function selectedPages(value, count) {
  const digits = '٠١٢٣٤٥٦٧٨٩';
  const text = value.replace(/[٠-٩]/g, digit => digits.indexOf(digit)).trim();
  if (!text) return Array.from({ length: count }, (_, index) => index);
  const pages = [];
  for (const token of text.split(/[,،]/)) {
    const range = token.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!range) throw { arabic: 'اكتب أرقام الصفحات أو النطاقات مثل 3، 1-2.' };
    const first = Number(range[1]);
    const last = Number(range[2] || range[1]);
    if (first < 1 || last < first || last > count || pages.length + last - first >= 1000) {
      throw { arabic: 'أحد النطاقات خارج عدد الصفحات أو الملفات المتاحة.' };
    }
    for (let i = first; i <= last; i++) pages.push(i - 1);
  }
  return pages;
}

async function addSelectedPages(target, source, indices, rotation, degrees) {
  for (const page of await target.copyPages(source, indices)) {
    if (rotation) page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
    target.addPage(page);
  }
}

let ocrCrop = null;

async function setupOcrCrop(file, preview, clear) {
  ocrCrop = null;
  const image = await imageCanvas(file);
  if (!preview.isConnected) return;
  const scale = Math.min(1, 640 / Math.max(image.width, image.height));
  preview.width = Math.max(1, Math.round(image.width * scale));
  preview.height = Math.max(1, Math.round(image.height * scale));
  const ctx = preview.getContext('2d');
  let start;
  let pointerId;
  function draw(selection) {
    ctx.drawImage(image, 0, 0, preview.width, preview.height);
    if (!selection) return;
    const { x, y, w, h } = selection;
    ctx.fillStyle = '#0a1a34a6';
    ctx.fillRect(0, 0, preview.width, preview.height);
    ctx.drawImage(image, x / preview.width * image.width, y / preview.height * image.height,
      w / preview.width * image.width, h / preview.height * image.height, x, y, w, h);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }
  function bounds(event) {
    const rect = preview.getBoundingClientRect();
    const x = Math.max(0, Math.min(preview.width, (event.clientX - rect.left) * preview.width / rect.width));
    const y = Math.max(0, Math.min(preview.height, (event.clientY - rect.top) * preview.height / rect.height));
    return { x: Math.min(start.x, x), y: Math.min(start.y, y), w: Math.abs(start.x - x), h: Math.abs(start.y - y) };
  }
  let selection = null;
  draw(null);
  preview.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = preview.getBoundingClientRect();
    start = { x: (event.clientX - rect.left) * preview.width / rect.width,
      y: (event.clientY - rect.top) * preview.height / rect.height };
    pointerId = event.pointerId;
    preview.setPointerCapture(pointerId);
  });
  preview.addEventListener('pointermove', event => {
    if (start && event.pointerId === pointerId) draw(bounds(event));
  });
  preview.addEventListener('pointerup', event => {
    if (!start || event.pointerId !== pointerId) return;
    const zone = bounds(event);
    start = null;
    if (zone.w >= 4 && zone.h >= 4) {
      selection = zone;
      ocrCrop = { file, x: zone.x / preview.width, y: zone.y / preview.height,
        w: zone.w / preview.width, h: zone.h / preview.height };
      clear.hidden = false;
    }
    draw(selection);
  });
  preview.addEventListener('pointercancel', () => { start = null; draw(selection); });
  clear.addEventListener('click', () => {
    selection = null;
    ocrCrop = null;
    clear.hidden = true;
    draw(null);
  });
}

async function recognizeText(file, progress) {
  let pdf;
  let worker;
  try {
    if (/\.pdf$/i.test(file.name)) {
      const root = cdn + 'pdfjs-dist@4.10.38/';
      const pdfjs = await import(root + 'build/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = root + 'build/pdf.worker.min.mjs';
      pdf = await pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
      if (pdf.numPages > 10) throw { arabic: 'استخراج النص يدعم حتى 10 صفحات لكل ملف.' };
    }
    const tesseract = await library('Tesseract', 'tesseract.js@6.0.1/dist/tesseract.min.js');
    worker = await tesseract.createWorker('ara+eng', 1, {
      workerPath: cdn + 'tesseract.js@6.0.1/dist/worker.min.js'
    });
    const texts = [];
    const count = pdf ? pdf.numPages : 1;
    for (let i = 1; i <= count; i++) {
      let image = file;
      if (!pdf && ocrCrop?.file === file) {
        const crop = ocrCrop;
        const source = await imageCanvas(file);
        image = document.createElement('canvas');
        image.width = Math.max(1, Math.round(crop.w * source.width));
        image.height = Math.max(1, Math.round(crop.h * source.height));
        image.getContext('2d').drawImage(source, crop.x * source.width, crop.y * source.height,
          crop.w * source.width, crop.h * source.height, 0, 0, image.width, image.height);
      }
      if (pdf) {
        const page = await pdf.getPage(i);
        const size = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(size.width, size.height)) });
        image = document.createElement('canvas');
        image.width = Math.ceil(viewport.width);
        image.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: image.getContext('2d'), viewport }).promise;
        page.cleanup();
      }
      const result = await worker.recognize(image);
      texts.push(result.data.text.trim());
      progress(10 + 85 * i / count);
    }
    const text = texts.join('\n\n').trim();
    if (!text) throw { arabic: 'لم يتم العثور على نص واضح في الملف.' };
    return { blob: new Blob([text], { type: 'text/plain;charset=utf-8' }), extension: 'txt' };
  } finally {
    try { await worker?.terminate(); } finally { await pdf?.destroy(); }
  }
}

async function imageCanvas(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 2600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    bitmap.close();
  }
}

function encodeCanvas(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')), type, quality);
  });
}

function numericOption(id, min, max) {
  const field = document.getElementById(id);
  const value = field.valueAsNumber;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw { arabic: 'أدخل قيمة صحيحة بين ' + min + ' و' + max + '.' };
  }
  return value;
}

async function processAdditional(mode, batch, progress) {
  const setting = id => document.getElementById(id)?.value || '';
  if (mode === 'ocr') return recognizeText(batch[0], progress);
  if (mode === 'compress-image') {
    const quality = numericOption('imageQuality', 10, 95) / 100;
    const entries = [];
    for (const [index, file] of batch.entries()) {
      const canvas = await imageCanvas(file);
      const context = canvas.getContext('2d');
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      const jpeg = await encodeCanvas(canvas, 'image/jpeg', quality);
      const original = jpeg.size >= file.size;
      entries.push({ blob: original ? file : jpeg, extension: original ? file.name.split('.').pop().toLowerCase() : 'jpg' });
      progress(10 + 80 * (index + 1) / batch.length);
    }
    if (entries.length === 1) return {
      ...entries[0],
      message: entries[0].blob === batch[0] ? 'لم ينخفض الحجم. رابط التنزيل يحفظ الصورة الأصلية.' : 'حجم الصورة بعد الضغط ' + formatSize(entries[0].blob.size)
    };
    const zip = new (await library('JSZip', 'jszip@3.10.1/dist/jszip.min.js'))();
    entries.forEach(({ blob, extension }, i) => zip.file('image-' + (i + 1) + '.' + extension, blob));
    return { blob: await zip.generateAsync({ type: 'blob' }), extension: 'zip' };
  }

  const { PDFDocument, degrees, rgb, StandardFonts } = await library('PDFLib', 'pdf-lib@1.17.1/dist/pdf-lib.min.js');
  const loadPdf = async file => {
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    if (pdf.getPageCount() > 100) throw { arabic: 'يدعم كل ملف PDF حتى 100 صفحة.' };
    return pdf;
  };
  if (mode === 'merge') {
    const order = selectedPages(setting('pageOrder'), batch.length);
    if (order.length !== batch.length || new Set(order).size !== batch.length) throw { arabic: 'اكتب رقم كل ملف مرة واحدة.' };
    const output = await PDFDocument.create();
    for (const [index, fileIndex] of order.entries()) {
      const pdf = await loadPdf(batch[fileIndex]);
      await addSelectedPages(output, pdf, pdf.getPageIndices());
      progress(10 + 80 * (index + 1) / order.length);
    }
    return pdfResult(output);
  }
  const pdf = await loadPdf(batch[0]);
  const count = pdf.getPageCount();
  progress(10);
  if (mode === 'split') {
    const ranges = setting('pageOrder').trim();
    const groups = (ranges ? ranges.split(/[,،]/) : pdf.getPageIndices().map(i => String(i + 1)));
    if (groups.length > 100 || groups.some(group => !group.trim())) throw { arabic: 'أدخل نطاقات صالحة حتى 100 نطاق.' };
    const zip = new (await library('JSZip', 'jszip@3.10.1/dist/jszip.min.js'))();
    for (const [index, group] of groups.entries()) {
      const output = await PDFDocument.create();
      await addSelectedPages(output, pdf, selectedPages(group, count));
      zip.file('part-' + (index + 1) + '.pdf', await output.save());
      progress(10 + 80 * (index + 1) / groups.length);
    }
    return { blob: await zip.generateAsync({ type: 'blob' }), extension: 'zip' };
  }
  if (mode === 'extract' || mode === 'organize') {
    if (mode === 'extract' && !setting('pageOrder').trim()) throw { arabic: 'حدّد الصفحات التي تريد استخراجها.' };
    const output = await PDFDocument.create();
    await addSelectedPages(output, pdf, selectedPages(setting('pageOrder'), count), Number(setting('rotation')), degrees);
    progress(90);
    return pdfResult(output);
  }

  const placement = setting('placement');
  const horizontal = (width, itemWidth) => placement === 'right' ? Math.max(0, width - itemWidth - 18) :
    placement === 'left' ? Math.min(18, Math.max(0, width - itemWidth)) : (width - itemWidth) / 2;
  if (mode === 'number') {
    const start = numericOption('startNumber', 0, 999999);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    pdf.getPages().forEach((page, index) => {
      const text = String(start + index);
      const size = Math.min(12, page.getWidth() / 10, page.getHeight() / 4);
      page.drawText(text, { x: horizontal(page.getWidth(), font.widthOfTextAtSize(text, size)), y: size, size, font, color: rgb(.13, .20, .32) });
      progress(10 + 80 * (index + 1) / count);
    });
  } else {
    const logo = document.getElementById('watermarkLogo').files[0];
    const text = setting('watermarkText').trim();
    if (!logo && !text) throw { arabic: 'اكتب نصًا للعلامة المائية أو اختر شعارًا.' };
    if (logo && (logo.size > 25 * 1024 * 1024 || !/\.(jpe?g|png|webp)$/i.test(logo.name))) throw { arabic: 'اختر شعار JPG أو PNG أو WebP حتى 25 ميجابايت.' };
    const opacity = numericOption('watermarkOpacity', 5, 100) / 100;
    const canvas = logo ? await imageCanvas(logo) : document.createElement('canvas');
    if (!logo) {
      canvas.width = 1400;
      canvas.height = 120;
      const ctx = canvas.getContext('2d');
      ctx.font = 'bold 78px Arial';
      ctx.fillStyle = '#17365f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 700, 60, 1380);
    }
    const mark = await pdf.embedPng(await (await encodeCanvas(canvas, 'image/png')).arrayBuffer());
    pdf.getPages().forEach((page, index) => {
      const { width, height } = page.getSize();
      const ratio = Math.min(width * .6 / mark.width, height * .4 / mark.height);
      const size = mark.scale(ratio);
      page.drawImage(mark, { ...size, x: horizontal(width, size.width), y: placement === 'center' ? (height - size.height) / 2 : Math.min(18, height - size.height), opacity });
      progress(10 + 80 * (index + 1) / count);
    });
  }
  return pdfResult(pdf);
}

async function processFiles(mode, batch, progress) {
  if (mode === 'images-pdf' || mode === 'word-pdf') {
    const { PDFDocument } = await library('PDFLib', 'pdf-lib@1.17.1/dist/pdf-lib.min.js');
    const pdf = await PDFDocument.create();
    progress(10);
    if (mode === 'word-pdf') {
      const mammoth = await library('mammoth', 'mammoth@1.11.0/mammoth.browser.min.js');
      const { value } = await mammoth.extractRawText({ arrayBuffer: await batch[0].arrayBuffer() });
      if (!value.trim()) throw { arabic: 'المستند لا يحتوي على نص يمكن تحويله.' };
      const canvas = document.createElement('canvas');
      canvas.width = 1190;
      canvas.height = 1684;
      const ctx = canvas.getContext('2d');
      function startPage() {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#222';
        ctx.font = '30px Arial';
      }
      async function savePage() {
        await addImage(pdf, await (await canvasBlob(canvas)).arrayBuffer(), 595, 842);
      }
      startPage();
      let y = 85;
      async function line(text, rtl) {
        if (y > 1600) {
          await savePage();
          startPage();
          y = 85;
        }
        ctx.direction = rtl ? 'rtl' : 'ltr';
        ctx.textAlign = rtl ? 'right' : 'left';
        ctx.fillText(text, rtl ? 1110 : 80, y, 1030);
        y += 44;
      }
      const paragraphs = value.trim().split(/\r?\n/);
      for (const [index, paragraph] of paragraphs.entries()) {
        const rtl = /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(paragraph);
        let row = '';
        for (const word of paragraph.trim().split(/\s+/)) {
          const next = row ? row + ' ' + word : word;
          if (row && ctx.measureText(next).width > 1030) {
            await line(row, rtl);
            row = word;
          } else row = next;
        }
        await line(row, rtl);
        progress(15 + 75 * (index + 1) / paragraphs.length);
      }
      await savePage();
    } else {
      for (const [index, file] of batch.entries()) {
        const bitmap = await createImageBitmap(file);
        try {
          const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          const ctx = canvas.getContext('2d', { alpha: false });
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          const fit = Math.min(595 / canvas.width, 842 / canvas.height);
          await addImage(pdf, await (await canvasBlob(canvas)).arrayBuffer(), canvas.width * fit, canvas.height * fit);
        } finally {
          bitmap.close();
        }
        progress(10 + 80 * (index + 1) / batch.length);
      }
    }
    return pdfResult(pdf);
  }

  const pdfRoot = cdn + 'pdfjs-dist@4.10.38/';
  const pdfjs = await import(pdfRoot + 'build/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = pdfRoot + 'build/pdf.worker.min.mjs';
  const source = await pdfjs.getDocument({
    data: await batch[0].arrayBuffer(),
    isEvalSupported: false,
    cMapUrl: pdfRoot + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: pdfRoot + 'standard_fonts/'
  }).promise;
  progress(10);
  try {
    if (source.numPages > 100) throw { arabic: 'تدعم هذه الأداة حتى 100 صفحة لكل ملف.' };
    if (mode === 'pdf-word') {
      const docx = await import(cdn + 'docx@9.5.1/+esm');
      const sections = [];
      let hasText = false;
      for (let i = 1; i <= source.numPages; i++) {
        const content = await (await source.getPage(i)).getTextContent();
        const lines = [];
        let row = '';
        for (const item of content.items) {
          if (!('str' in item)) continue;
          row += item.str + (item.hasEOL ? '' : ' ');
          if (item.hasEOL) {
            lines.push(row.trim());
            row = '';
          }
        }
        if (row.trim()) lines.push(row.trim());
        hasText ||= lines.some(Boolean);
        sections.push({ children: (lines.length ? lines : ['']).map(text =>
          new docx.Paragraph({ text, bidirectional: /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text) })) });
        progress(10 + 80 * i / source.numPages);
      }
      if (!hasText) throw { arabic: 'لم نجد نصاً قابلاً للاستخراج. الملفات الممسوحة ضوئياً تحتاج إلى OCR.' };
      return {
        blob: await docx.Packer.toBlob(new docx.Document({ sections })),
        extension: 'docx'
      };
    }
    const compress = mode === 'compress';
    const pdf = compress ? await (await library('PDFLib', 'pdf-lib@1.17.1/dist/pdf-lib.min.js')).PDFDocument.create() : null;
    const zip = compress ? null : new (await library('JSZip', 'jszip@3.10.1/dist/jszip.min.js'))();
    for (let i = 1; i <= source.numPages; i++) {
      const page = await source.getPage(i);
      const size = page.getViewport({ scale: 1 });
      const scale = Math.min(compress ? 1 : 1.6, 2200 / Math.max(size.width, size.height));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      const jpeg = await canvasBlob(canvas);
      if (compress) await addImage(pdf, await jpeg.arrayBuffer(), size.width, size.height);
      else zip.file('page-' + i + '.jpg', jpeg);
      page.cleanup();
      progress(10 + 80 * i / source.numPages);
    }
    if (!compress) return { blob: await zip.generateAsync({ type: 'blob' }), extension: 'zip' };
    const result = await pdfResult(pdf);
    if (result.blob.size >= batch[0].size) {
      return { blob: batch[0], extension: 'pdf', message: 'لم ينخفض الحجم. رابط التنزيل يحفظ الملف الأصلي.' };
    }
    return { ...result, message: 'الحجم بعد الضغط ' + formatSize(result.blob.size) };
  } finally {
    await source.destroy();
  }
}
