import type { InspectionRecord, EmergencyReport } from '../types';
import firebaseConfig from '../../firebase-applet-config.json';

const CLIENT_ID = firebaseConfig.oAuthClientId || '244957106087-kchgeruk4fgp0r93uqo8tv3hkcd264si.apps.googleusercontent.com';
const SCOPES = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets';

let accessToken: string | null = null;
let tokenClient: any = null;

// Initialize Google Token Client
export function initGoogleOAuth(onTokenReceived?: (token: string) => void): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve();

    const checkGsi = () => {
      const google = (window as any).google;
      if (google?.accounts?.oauth2) {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          callback: (response: any) => {
            if (response.error !== undefined) {
              console.error('Google OAuth Error:', response);
              return;
            }
            accessToken = response.access_token;
            if (accessToken) {
              sessionStorage.setItem('bmta_google_token', accessToken);
              if (onTokenReceived) onTokenReceived(accessToken);
            }
          },
        });
        resolve();
      } else {
        setTimeout(checkGsi, 200);
      }
    };
    checkGsi();
  });
}

// Request Google Token via GSI Popup
export async function requestGoogleAccessToken(): Promise<string> {
  const cached = sessionStorage.getItem('bmta_google_token');
  if (cached && !accessToken) {
    accessToken = cached;
  }

  if (accessToken) return accessToken;

  return new Promise((resolve, reject) => {
    const google = (window as any).google;
    if (!tokenClient && google?.accounts?.oauth2) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (resp: any) => {
          if (resp.error) {
            reject(resp.error);
          } else {
            accessToken = resp.access_token;
            sessionStorage.setItem('bmta_google_token', resp.access_token);
            resolve(resp.access_token);
          }
        },
      });
    }

    if (!tokenClient) {
      reject(new Error('Google Identity Services not loaded yet'));
      return;
    }

    // Overwrite callback for this specific prompt
    tokenClient.callback = (resp: any) => {
      if (resp.error) {
        reject(resp.error);
      } else {
        accessToken = resp.access_token;
        sessionStorage.setItem('bmta_google_token', resp.access_token);
        resolve(resp.access_token);
      }
    };

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

export function getStoredGoogleToken(): string | null {
  return accessToken || sessionStorage.getItem('bmta_google_token');
}

export function clearGoogleToken() {
  accessToken = null;
  sessionStorage.removeItem('bmta_google_token');
}

// Export inspections & emergencies to a new or existing Google Sheet
export async function exportToGoogleSheets(
  inspections: InspectionRecord[],
  emergencies: EmergencyReport[],
  customTitle?: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const token = await requestGoogleAccessToken();

  const title = customTitle || `BMTA Zone 6 Bus Inspection Log - ${new Date().toLocaleDateString('th-TH')}`;

  // 1. Create a new Google Spreadsheet
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
      sheets: [
        {
          properties: {
            title: 'บันทึกการตรวจสภาพรถ (Inspections)',
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
        {
          properties: {
            title: 'รายงานเหตุฉุกเฉิน (Emergencies)',
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  if (!createResponse.ok) {
    const errorText = await createResponse.text();
    throw new Error(`Failed to create Google Sheet: ${errorText}`);
  }

  const sheetData = await createResponse.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 2. Populate Header & Data for Inspections sheet
  const inspectionRows = [
    [
      'เลขข้างรถ (Bus No.)',
      'สายรถ (Route)',
      'อู่ประจำการ (Depot)',
      'สถานะ (Status)',
      'ผู้ตรวจสภาพ (Inspector)',
      'รหัสพนักงาน (Staff ID)',
      'วันเวลาที่ตรวจ (Date/Time)',
      'รายการที่มีปัญหา (Issues)',
      'หมายเหตุ (Notes)',
    ],
    ...inspections.map((item) => [
      item.busNumber,
      item.route,
      item.depot,
      item.status === 'passed' ? 'ผ่าน (Passed)' : 'ไม่ผ่าน (Failed)',
      item.staffName,
      item.staffId,
      item.date,
      item.issues.join(', ') || '-',
      item.notes || '-',
    ]),
  ];

  // 3. Populate Header & Data for Emergencies sheet
  const emergencyRows = [
    [
      'ประเภทเหตุการณ์ (Type)',
      'รายละเอียด (Details)',
      'เลขข้างรถ (Bus No.)',
      'สายรถ (Route)',
      'สถานที่เกิดเหตุ (Location)',
      'ผู้รายงาน (Reported By)',
      'รหัสพนักงาน (Staff ID)',
      'วันเวลาที่เกิดเหตุ (Timestamp)',
      'สถานะการดำเนินการ (Status)',
    ],
    ...emergencies.map((emg) => [
      emg.typeLabel,
      emg.details || '-',
      emg.busNumber || '-',
      emg.route || '-',
      emg.location || '-',
      emg.reportedBy || '-',
      emg.staffId || '-',
      emg.timestamp,
      emg.status === 'resolved' ? 'เสร็จสิ้น (Resolved)' : 'กำลังดำเนินการ (In Progress)',
    ]),
  ];

  // Write inspections values
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/บันทึกการตรวจสภาพรถ (Inspections)!A1:I${inspectionRows.length}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: inspectionRows,
      }),
    }
  );

  // Write emergencies values
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/รายงานเหตุฉุกเฉิน (Emergencies)!A1:I${emergencyRows.length}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: emergencyRows,
      }),
    }
  );

  localStorage.setItem('bmta_last_synced_sheet', spreadsheetUrl);
  localStorage.setItem('bmta_last_synced_time', new Date().toISOString());

  return { spreadsheetId, spreadsheetUrl };
}

// Upload summary report HTML or text to Google Drive
export async function exportReportToGoogleDrive(
  reportTitle: string,
  contentHtml: string
): Promise<{ fileId: string; webViewLink: string }> {
  const token = await requestGoogleAccessToken();

  const metadata = {
    name: `${reportTitle}.html`,
    mimeType: 'text/html',
    description: 'BMTA Zone 6 Operations Daily Inspection Report',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: text/html; charset=UTF-8\r\n\r\n' +
    contentHtml +
    closeDelimiter;

  const uploadResponse = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartRequestBody,
    }
  );

  if (!uploadResponse.ok) {
    const errText = await uploadResponse.text();
    throw new Error(`Google Drive Upload failed: ${errText}`);
  }

  const result = await uploadResponse.json();
  localStorage.setItem('bmta_last_drive_file', result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`);
  return { fileId: result.id, webViewLink: result.webViewLink || `https://drive.google.com/file/d/${result.id}/view` };
}
