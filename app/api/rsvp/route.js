import { NextResponse } from 'next/server';

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyfVOxfBdrKCEfXfxemh78mEuLZTuXxi_O5_8wQufXeFw_lAR_0IigUoi-XBknzqrLT/exec';

export async function POST(request) {
  try {
    const data = await request.json();

    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain', // Apps Script requires text/plain to avoid CORS issues
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.error || 'Failed to submit to Google Sheets');
    }

    return NextResponse.json({ success: true, message: 'RSVP saved successfully!' });
  } catch (error) {
    console.error('RSVP API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
