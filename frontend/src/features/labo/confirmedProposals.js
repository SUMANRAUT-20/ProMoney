export function proposalError(items, receipt) {
  for (const item of items) {
    const amount = receipt ? Number(item.amount) : Math.round(Number(item.amount));
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return 'Every proposed item must have a positive whole-yen JPY amount.';
    }
    if (!String(item.note || '').trim()) return 'Every proposed item needs a short payee or title.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(receipt?.date ?? item.transaction_date ?? ''))) {
      return 'Every proposed item must have a valid YYYY-MM-DD date.';
    }
  }
  return '';
}

export async function saveConfirmedProposals(items, finance, receipt) {
  const saved = [];
  try {
    const accountId = finance.accounts?.[0]?.id ? String(finance.accounts[0].id) : null;
    for (const item of items) {
      const title = String(item.note || item.category_name).trim().slice(0, 120);
      const record = await finance.addTransaction({
        kind: item.kind,
        amount: receipt ? Number(item.amount) : Math.round(Number(item.amount)),
        category_id: item.category_id, category_name: receipt ? null : item.category_name,
        account_id: item.account_id ?? accountId,
        transaction_date: receipt?.date ?? item.transaction_date,
        note: receipt ? receipt.merchant.trim() : title,
        title,
      });
      if (record?.id == null) throw new Error('The saved transaction ID was missing.');
      saved.push({ itemId: item.itemId, record });
    }
    return { saved, error: '' };
  } catch (error) {
    return { saved, error: error.message || 'Could not save confirmed transactions.' };
  }
}

export async function undoConfirmedProposals(ids, removeTransaction) {
  let removed = 0;
  try {
    for (const id of ids) {
      await removeTransaction(id);
      removed += 1;
    }
    return { remaining: [], error: '' };
  } catch (error) {
    return { remaining: ids.slice(removed), error: error.message || 'Could not undo the saved transaction(s).' };
  }
}
