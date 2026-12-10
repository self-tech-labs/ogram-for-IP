'use strict';

const byId = (id) => document.getElementById(id);
const form = byId('report-form');
const fields = byId('report-fields');
const send = byId('send-report');
const clear = byId('clear-report');
const reportStatus = byId('report-status');
const receiptPanel = byId('receipt-panel');
const issuedReceipt = byId('new-receipt');
const deleteForm = byId('delete-form');
const deleteReceipt = byId('delete-receipt');
const remove = byId('delete-report');
const deleteStatus = byId('delete-status');
const receiptFormat = /^swd1_[a-f0-9]{64}$/;
let pendingReport;
let sending = false;
let deleting = false;

async function post(formElement, payload) {
  const response = await fetch(formElement.action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    referrerPolicy: 'strict-origin',
  });
  const data = await response.json();
  return { response, data };
}

function reportPayload() {
  const excerpt = byId('example').value.trim();
  const niceClass = byId('nice-class').value;
  return {
    issue: byId('issue').value,
    ...(excerpt ? { excerpt } : {}),
    ...(niceClass ? { class_number: Number(niceClass) } : {}),
    submission_key: Math.floor(Date.now() / 1000) + '.' + crypto.randomUUID(),
    confirm_share: true,
  };
}

form.addEventListener('reset', () => {
  if (sending) return;
  pendingReport = undefined;
  fields.disabled = false;
  send.textContent = 'Send report';
  reportStatus.textContent = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (sending || !form.reportValidity()) return;
  sending = true;
  send.disabled = true;
  clear.disabled = true;
  try {
    pendingReport ??= reportPayload();
    fields.disabled = true;
    reportStatus.textContent = 'Sending…';
    const { response, data } = await post(form, pendingReport);
    if (response.ok && data.status === 'received' && receiptFormat.test(data.deletion_receipt)) {
      issuedReceipt.value = data.deletion_receipt;
      deleteReceipt.value = data.deletion_receipt;
      receiptPanel.hidden = false;
      byId('receipt-status').textContent = '';
      deleteStatus.textContent = '';
      form.hidden = true;
      pendingReport = undefined;
      byId('receipt-heading').focus();
      return;
    }
    if (response.status >= 400 && response.status < 500 && response.status !== 429) {
      fields.disabled = false;
      pendingReport = undefined;
      send.textContent = 'Send report';
      reportStatus.textContent = 'The report was declined. Check the fields, or contact support.';
      return;
    }
    throw new Error('Submission unconfirmed');
  } catch {
    send.textContent = 'Retry submission';
    reportStatus.textContent = 'Submission could not be confirmed. Retry to retrieve the receipt for this report. Clear the form to discard this attempt.';
  } finally {
    sending = false;
    send.disabled = false;
    clear.disabled = false;
  }
});

byId('copy-receipt').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(issuedReceipt.value);
    byId('receipt-status').textContent = 'Receipt copied.';
  } catch {
    issuedReceipt.focus();
    issuedReceipt.select();
    byId('receipt-status').textContent = 'Select Copy to keep the receipt.';
  }
});

deleteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (deleting || !deleteForm.reportValidity()) return;
  deleting = true;
  remove.disabled = true;
  deleteReceipt.readOnly = true;
  const receipt = deleteReceipt.value;
  deleteStatus.textContent = 'Deleting…';
  try {
    const { response, data } = await post(deleteForm, { deletion_receipt: receipt });
    if (!response.ok || data.status !== 'removed') throw new Error('Deletion unconfirmed');
    deleteReceipt.value = '';
    if (issuedReceipt.value === receipt) {
      issuedReceipt.value = '';
      receiptPanel.hidden = true;
      form.reset();
      form.hidden = false;
    }
    deleteStatus.textContent = 'No active report remains for this receipt.';
  } catch {
    deleteStatus.textContent = 'Deletion could not be confirmed. Retry with the same receipt or contact support.';
  } finally {
    deleting = false;
    deleteReceipt.readOnly = false;
    remove.disabled = false;
  }
});

send.disabled = false;
remove.disabled = false;
