/* 문서 블록 → 한글(HWPX) 파일 변환 (브라우저에서 바로 실행, 서버 불필요)
   기본 틀은 hwpx-base.js (tools/build_hwpx_base.py 로 생성) */
(function () {
  'use strict';
  const x = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // [문단모양, 글자모양]  문단모양 20=가운데 21~24=왼쪽(0~3단계) 25=오른쪽 / 글자모양 7=20pt굵게 8=15pt굵게 9=15pt 10=12pt
  function style(b) {
    switch (b.k) {
      case 'org': return [20, 8];
      case 'title': return [20, 7];
      case 'sub': return [20, 8];
      case 'h': return [21, 8];
      case 'p': return [21 + Math.min(3, b.lv || 0), 9];
      case 'kv': return [21, 9];
      case 'right': return [25, 10];
      case 'center': return [20, 8];
      default: return [21, 9];
    }
  }
  function text(b) {
    if (b.k === 'kv') return b.l + '  ' + b.t;
    if (b.k === 'gap') return '';
    return b.t || '';
  }
  function run(cr, t) {
    return t ? `<hp:run charPrIDRef="${cr}"><hp:t>${x(t)}</hp:t></hp:run>` : `<hp:run charPrIDRef="${cr}"><hp:t/></hp:run>`;
  }

  async function buildHwpx(blocks, title) {
    const B = window.HWPX_BASE;
    if (!B || !window.JSZip) throw new Error('HWPX 모듈을 불러오지 못했습니다.');
    const list = blocks.length ? blocks : [{ k: 'gap' }];
    let id = 1000000001;
    const first = style(list[0]);
    let sec = B.secHead
      .replace('{{P0}}', first[0])
      .replace('{{ID0}}', id++)
      .replace('{{FIRST_RUN}}', run(first[1], text(list[0])));
    const rest = list.slice(1).map(b => {
      const [pr, cr] = style(b);
      return `  <hp:p id="${id++}" paraPrIDRef="${pr}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">${run(cr, text(b))}</hp:p>\n`;
    }).join('');
    sec += rest + B.secTail;

    const zip = new JSZip();
    zip.file('mimetype', B.files['mimetype'], { compression: 'STORE', createFolders: false });
    Object.keys(B.files).forEach(k => {
      if (k === 'mimetype') return;
      let c = B.files[k];
      if (k === 'Contents/content.hpf') c = c.replace('<opf:title/>', `<opf:title>${x(title)}</opf:title>`);
      zip.file(k, c, { compression: 'DEFLATE', createFolders: false });
    });
    zip.file('Contents/section0.xml', sec, { compression: 'DEFLATE', createFolders: false });
    zip.file('Preview/PrvText.txt', list.map(text).join('\n'), { compression: 'DEFLATE', createFolders: false });
    return zip.generateAsync({ type: 'blob', mimeType: 'application/hwp+zip' });
  }
  window.buildHwpx = buildHwpx;
})();
