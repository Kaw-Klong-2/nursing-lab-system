/**
 * KUNurse+Lab — Google Apps Script Bridge สำหรับรับอัปโหลดไฟล์รายงาน/รูปหลักฐานแจ้งซ่อมเข้าสู่ Google Drive
 *
 * วิธีติดตั้ง (ใช้เวลา ~2 นาที ไม่ต้องตั้งค่า Google Cloud Console):
 * 1. เปิด Google Drive ของห้องปฏิบัติการ (เช่น บัญชี @ku.th) สร้างโฟลเดอร์ชื่อ "KUNurseLab_Repair_Evidence"
 *    แล้วคัดลอก Folder ID จาก URL (ส่วนหลัง /folders/)
 * 2. ไปที่ https://script.google.com -> กด "New project" -> วางโค้ดนี้แทนที่ทั้งหมด
 * 3. แก้ไข DEFAULT_FOLDER_ID และ SHARED_SECRET ด้านล่าง (ควรตั้ง SHARED_SECRET เป็นข้อความสุ่มที่เดายาก)
 * 4. กด Deploy -> New deployment -> เลือกประเภท "Web app"
 *    - Execute as: Me (บัญชีเจ้าของ Google Drive)
 *    - Who has access: Anyone
 * 5. คัดลอก Web App URL (https://script.google.com/macros/s/.../exec) ไปใส่ใน .env / Vercel:
 *    - GOOGLE_DRIVE_APPS_SCRIPT_URL="https://script.google.com/macros/s/.../exec"
 *    - GOOGLE_DRIVE_APPS_SCRIPT_SECRET="<ค่าเดียวกับ SHARED_SECRET>"
 *    - GOOGLE_DRIVE_REPAIR_FOLDER_ID="<Folder ID>"
 */

const DEFAULT_FOLDER_ID = 'PUT_YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE';
const SHARED_SECRET = 'PUT_YOUR_RANDOM_SECRET_TOKEN_HERE';

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSubFolder(parentFolder, subFolderName) {
  if (!subFolderName) return parentFolder;
  const cleanName = String(subFolderName).replace(/[\\/:*?"<>|]/g, '_').trim();
  if (!cleanName) return parentFolder;
  const existing = parentFolder.getFoldersByName(cleanName);
  if (existing.hasNext()) return existing.next();
  return parentFolder.createFolder(cleanName);
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (SHARED_SECRET && SHARED_SECRET !== 'PUT_YOUR_RANDOM_SECRET_TOKEN_HERE') {
      if (String(body.secret || '') !== SHARED_SECRET) {
        return jsonResponse({ success: false, error: 'Unauthorized: Secret token mismatch' });
      }
    }

    const folderId = String(body.folderId || DEFAULT_FOLDER_ID || '').trim();
    if (!folderId || folderId === 'PUT_YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE') {
      return jsonResponse({ success: false, error: 'Missing target Google Drive folderId' });
    }

    const rootFolder = DriveApp.getFolderById(folderId);

    // 1. ทดสอบการเชื่อมต่อ (PING)
    if (body.action === 'PING') {
      return jsonResponse({
        success: true,
        folderName: rootFolder.getName(),
        folderId: rootFolder.getId(),
      });
    }

    // 2. อัปโหลดไฟล์เข้าสู่โฟลเดอร์ (แยกโฟลเดอร์รายเดือนอัตโนมัติ เช่น 2569-11)
    if (body.action === 'UPLOAD') {
      const fileName = String(body.fileName || ('repair_' + Date.now())).trim();
      const mimeType = String(body.mimeType || 'application/octet-stream').trim();
      const base64Data = String(body.base64Data || '');
      if (!base64Data) {
        return jsonResponse({ success: false, error: 'Missing base64Data' });
      }

      const targetFolder = getOrCreateSubFolder(rootFolder, body.subFolderName);
      const bytes = Utilities.base64Decode(base64Data);
      const blob = Utilities.newBlob(bytes, mimeType, fileName);
      const file = targetFolder.createFile(blob);

      if (body.publicLink !== false) {
        try {
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        } catch (shareErr) {
          // กรณี Workspace จำกัดไม่ให้เปิดแชร์สาธารณะ ระบบจะคงสิทธิ์ของโฟลเดอร์หลักไว้แทน
        }
      }

      const fileId = file.getId();
      const isImage = mimeType.toLowerCase().indexOf('image/') === 0;

      return jsonResponse({
        success: true,
        fileId: fileId,
        name: file.getName(),
        mimeType: file.getMimeType(),
        size: file.getSize(),
        url: 'https://drive.google.com/file/d/' + fileId + '/view',
        previewUrl: isImage
          ? 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1200'
          : 'https://drive.google.com/file/d/' + fileId + '/preview',
        downloadUrl: 'https://drive.google.com/uc?export=download&id=' + fileId,
      });
    }

    return jsonResponse({ success: false, error: 'Unsupported action' });
  } catch (err) {
    return jsonResponse({
      success: false,
      error: err && err.message ? String(err.message) : 'Unexpected Apps Script error',
    });
  }
}
