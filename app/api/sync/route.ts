import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(req: NextRequest) {
  try {
    const { accessToken, provider, service, price, email } = await req.json();
    
    if (!accessToken) {
      return NextResponse.json({ error: 'Missing access token' }, { status: 401 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth });
    
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 2); // 2 days from now
    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 2);

    let eventUrl = '';
    try {
      const event = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: {
          summary: `Service: ${service} by ${provider}`,
          description: `Booked via B2B2C Marketplace. Cost: R${price}`,
          start: { dateTime: startTime.toISOString() },
          end: { dateTime: endTime.toISOString() },
        }
      });
      eventUrl = event.data.htmlLink || '';
    } catch (e) {
      console.log('Calendar error, might not have permissions:', e);
    }

    const tasks = google.tasks({ version: 'v1', auth });
    try {
      await tasks.tasks.insert({
        tasklist: '@default',
        requestBody: {
          title: `Prepare for ${service}`,
          notes: `Provider: ${provider}. Ensure space is ready.`
        }
      });
    } catch (e) {
      console.log('Tasks error:', e);
    }

    return NextResponse.json({ success: true, message: 'Synced to Google Workspace successfully.', eventUrl });
  } catch (error: any) {
    console.error('Workspace sync error:', error);
    return NextResponse.json({ error: error.message || 'Failed to sync' }, { status: 500 });
  }
}
