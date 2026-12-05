const tools=document.querySelectorAll('.tool-card'),workspace=document.getElementById('workspace'),title=document.getElementById('workspaceTitle'),input=document.getElementById('fileInput'),drop=document.getElementById('dropzone'),fileState=document.getElementById('fileState'),convert=document.getElementById('convertBtn'),toast=document.getElementById('toast');let current=tools[0],files=[];
const hints={
  'word-pdf':'DOCX — تحويل النص فقط، حتى 25 ميجابايت',
  'pdf-word':'PDF — استخراج النص القابل للتحديد، حتى 100 صفحة',
  'compress':'PDF — الضغط يحول الصفحات إلى صور وقد يؤثر على الوضوح والبحث',
  'images-pdf':'JPG أو PNG أو WEBP — حتى 20 صورة',
  'pdf-images':'PDF — تنزيل صور JPG في ملف ZIP، حتى 100 صفحة'
};
function selectTool(card){tools.forEach(x=>x.classList.remove('active'));card.classList.add('active');current=card;title.textContent=card.dataset.label;input.accept=card.dataset.accept;input.multiple=card.dataset.multiple==='true';document.getElementById('fileHint').textContent=hints[card.dataset.tool];reset();workspace.classList.add('open');setTimeout(()=>workspace.scrollIntoView({behavior:'smooth',block:'center'}),80)}
tools.forEach(card=>card.addEventListener('click',()=>selectTool(card)));document.getElementById('closeWorkspace').onclick=()=>workspace.classList.remove('open');document.getElementById('removeFile').onclick=reset;
function reset(){files=[];input.value='';drop.hidden=false;fileState.hidden=true;convert.disabled=true;document.getElementById('progressBar').style.width='0'}
function showToast(msg){toast.textContent=msg;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3000)}
function receive(list){const chosen=[...list];if(!chosen.length)return;if(chosen.some(f=>f.size>25*1024*1024)){showToast('حجم الملف أكبر من الحد المسموح');return}if(current.dataset.tool==='images-pdf'&&chosen.some(f=>!f.type.startsWith('image/'))){showToast('اختر ملفات صور فقط');return}files=chosen;drop.hidden=true;fileState.hidden=false;document.getElementById('fileName').textContent=files.length>1?`${files.length} صور محددة`:files[0].name;document.getElementById('fileSize').textContent=formatSize(files.reduce((n,f)=>n+f.size,0));document.getElementById('fileBadge').textContent=current.dataset.tool==='images-pdf'?'IMG':(files[0].name.split('.').pop()||'FILE').toUpperCase();document.getElementById('fileBadge').style.background=current.dataset.color;convert.disabled=false}
function formatSize(n){return n<1024*1024?`${(n/1024).toFixed(1)} كيلوبايت`:`${(n/1024/1024).toFixed(1)} ميجابايت`}
input.addEventListener('change',e=>receive(e.target.files));['dragenter','dragover'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.add('drag')}));['dragleave','drop'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('drag')}));drop.addEventListener('drop',e=>receive(e.dataTransfer.files));
const dialog = document.getElementById('conversionDialog');
const download = document.getElementById('conversionDownload');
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
    reset();
    clearDownload();
    if (workspace.classList.contains('open')) current.focus();
  }
});

let running = false;
let outputFile;
const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function shareableDownload() {
  return isAppleMobile && outputFile && typeof navigator.share === 'function' &&
    navigator.canShare?.({ files: [outputFile] });
}

download.addEventListener('click', async event => {
  if (!shareableDownload()) return;
  event.preventDefault();
  try {
    await navigator.share({ files: [outputFile] });
  } catch (error) {
    if (error.name !== 'AbortError') {
      dialogMessage.textContent = 'تعذر فتح خيارات الحفظ. جرّب فتح صيغة في Safari.';
    }
  }
});

function clearDownload() {
  outputFile = undefined;
  if (download.hasAttribute('href')) URL.revokeObjectURL(download.href);
  download.removeAttribute('href');
  download.hidden = true;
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
  const valid = mode === 'images-pdf' ? /\.(jpe?g|png|webp)$/i :
    mode === 'word-pdf' ? /\.docx$/i : /\.pdf$/i;
  if (batch.length > (mode === 'images-pdf' ? 20 : 1) || batch.some(file => !valid.test(file.name))) {
    showToast('تحقق من صيغة الملفات وعددها حسب الأداة المختارة.');
    return;
  }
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
    const { blob, extension, message } = await processFiles(mode, batch, updateProgress);
    if (files !== batch) return;
    const filename = batch[0].name.replace(/\.[^.]+$/, '') + '-sighah.' + extension;
    outputFile = new File([blob], filename, { type: blob.type });
    // Keep the real MIME type for native sharing and request a download for anchor fallback.
    download.href = URL.createObjectURL(new Blob([outputFile], { type: 'application/octet-stream' }));
    download.download = filename;
    download.textContent = shareableDownload() ? 'حفظ الملف' : 'تنزيل الملف';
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
