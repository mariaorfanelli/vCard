/*
 * vCard QR Generator
 * Builds a VCARD 3.0 payload from the form, encodes it into a QR code, and lets
 * the user download it as PNG or SVG. Everything runs client-side — no network.
 */

(function () {
  'use strict';

  var form = document.getElementById('vcard-form');
  var errorEl = document.getElementById('form-error');
  var qrContainer = document.getElementById('qr-container');
  var placeholder = document.getElementById('qr-placeholder');
  var downloadActions = document.getElementById('download-actions');
  var downloadPngBtn = document.getElementById('download-png');
  var downloadSvgBtn = document.getElementById('download-svg');
  var newBtn = document.getElementById('new-btn');
  var resetBtn = document.getElementById('reset-btn');

  // Holds the state of the most recently generated code.
  var current = null; // { qr, fileName }

  /** Escape a value per the VCARD 3.0 spec (RFC 2426). */
  function escapeVCard(value) {
    return String(value)
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  /** Read + trim the value of a form field by id. */
  function val(id) {
    return document.getElementById(id).value.trim();
  }

  /** Build the VCARD text that gets embedded in the QR code. */
  function buildVCard(data) {
    var lines = ['BEGIN:VCARD', 'VERSION:3.0'];

    var fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
    if (fullName) {
      lines.push('FN:' + escapeVCard(fullName));
      // N: Family;Given;Additional;Prefix;Suffix
      lines.push('N:' + escapeVCard(data.lastName) + ';' + escapeVCard(data.firstName) + ';;;');
    }
    if (data.organization) lines.push('ORG:' + escapeVCard(data.organization));
    if (data.title) lines.push('TITLE:' + escapeVCard(data.title));
    if (data.phone) lines.push('TEL;TYPE=CELL:' + escapeVCard(data.phone));
    if (data.email) lines.push('EMAIL;TYPE=INTERNET:' + escapeVCard(data.email));
    if (data.website) lines.push('URL:' + escapeVCard(data.website));

    lines.push('END:VCARD');
    // VCARD readers expect CRLF line endings.
    return lines.join('\r\n');
  }

  /** Derive a friendly file name from the contact's name. */
  function makeFileName(data) {
    var base = [data.firstName, data.lastName].filter(Boolean).join('-') || 'contact';
    return base.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') + '-vcard-qr';
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  /** Render the QR code SVG into the preview container. */
  function renderQr(qr) {
    placeholder.hidden = true;
    qrContainer.innerHTML = qr.createSvgTag({ scalable: true, margin: 0 });
    downloadActions.hidden = false;
  }

  /** Download a Blob under the given file name. */
  function downloadBlob(blob, fileName) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Revoke on the next tick so the download has a chance to start.
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /** Export the current QR code to a crisp PNG via canvas. */
  function downloadPng() {
    if (!current) return;
    var qr = current.qr;
    var count = qr.getModuleCount();
    var scale = 20;            // pixels per module → high-resolution output
    var margin = 4;            // quiet zone in modules
    var size = (count + margin * 2) * scale;

    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (var row = 0; row < count; row++) {
      for (var col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect((col + margin) * scale, (row + margin) * scale, scale, scale);
        }
      }
    }

    canvas.toBlob(function (blob) {
      downloadBlob(blob, current.fileName + '.png');
    }, 'image/png');
  }

  /** Export the current QR code to SVG. */
  function downloadSvg() {
    if (!current) return;
    var svg = current.qr.createSvgTag({ scalable: true, margin: 4 });
    var doc = '<?xml version="1.0" encoding="UTF-8"?>\n' + svg;
    var blob = new Blob([doc], { type: 'image/svg+xml' });
    downloadBlob(blob, current.fileName + '.svg');
  }

  /** Reset the preview back to its empty state. */
  function resetPreview() {
    current = null;
    qrContainer.innerHTML = '';
    qrContainer.appendChild(placeholder);
    placeholder.hidden = false;
    downloadActions.hidden = true;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearError();

    var data = {
      firstName: val('firstName'),
      lastName: val('lastName'),
      organization: val('organization'),
      title: val('title'),
      phone: val('phone'),
      email: val('email'),
      website: val('website')
    };

    // Require at least a name or a way to be reached.
    if (!data.firstName && !data.lastName && !data.phone && !data.email) {
      showError('Add at least a name, phone, or email to generate a card.');
      return;
    }

    var vcard = buildVCard(data);

    // typeNumber 0 = auto-size; 'M' = ~15% error correction (good for print).
    var qr = qrcode(0, 'M');
    qr.addData(vcard);
    qr.make();

    current = { qr: qr, fileName: makeFileName(data) };
    renderQr(qr);
  });

  downloadPngBtn.addEventListener('click', downloadPng);
  downloadSvgBtn.addEventListener('click', downloadSvg);

  newBtn.addEventListener('click', function () {
    resetPreview();
    form.reset();
    clearError();
    document.getElementById('firstName').focus();
  });

  resetBtn.addEventListener('click', function () {
    resetPreview();
    clearError();
  });
})();
