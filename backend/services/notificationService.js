const db = require('../config/db');

async function dispatchNotification({
  title,
  message,
  category = 'Application Update',
  channel = 'All Channels',
  target_audience = 'All Citizens',
  village_id = 1,
  sent_by = 'System'
}) {
  const channelsUsed = channel === 'All Channels' ? ['SMS', 'Email', 'WhatsApp', 'In-App'] : [channel];
  const result = await db.query(
    `INSERT INTO notifications (title, message, category, channel, target_audience, village_id, delivery_status, sent_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, message, category, channel, target_audience, village_id, `Dispatched (${channelsUsed.join(', ')})`, sent_by]
  );

  return {
    id: result.insertId,
    title,
    channel,
    channelsUsed,
    delivery_status: `Dispatched (${channelsUsed.join(', ')})`
  };
}

module.exports = { dispatchNotification };
