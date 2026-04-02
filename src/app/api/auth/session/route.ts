import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const token = cookies().get('github_token')?.value;
  if (!token) return NextResponse.json({ user: null });
  
  const res = await fetch('https://api.github.com/user', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (res.ok) {
    const user = await res.json();
    return NextResponse.json({ user: { login: user.login, avatar_url: user.avatar_url } });
  } else {
    return NextResponse.json({ user: null });
  }
}
