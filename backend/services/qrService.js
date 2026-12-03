const QRCode = require('qrcode');

async function generateApplicationQR(applicationNo, verificationCode) {
  const payload = JSON.stringify({
    app: 'GRAMA-SAMAGRAHA-SACHIVALAYAM',
    application_no: applicationNo,
    verify_code: verificationCode
  });
  return QRCode.toDataURL(payload, { width: 220, margin: 1 });
}

module.exports = { generateApplicationQR };
