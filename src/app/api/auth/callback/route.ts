import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (!code) return NextResponse.redirect('http://localhost:3000/?error=NoCode');

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code
    })
  });
  
  const data = await res.json();
  if (data.access_token) {
    cookies().set('github_token', data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/'
    });
    return NextResponse.redirect('http://localhost:3000/?login=success');
  } else {
    return NextResponse.redirect('http://localhost:3000/?error=' + encodeURIComponent(data.error_description || 'Auth Failed'));
  }
}

export async function DELETE() {
  cookies().delete('github_token');
  return NextResponse.json({ success: true });
}
