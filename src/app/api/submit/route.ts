import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const githubToken = cookies().get('github_token')?.value;
    if (!githubToken) {
      return NextResponse.json({ error: 'Not authenticated with GitHub. Please log in first.' }, { status: 401 });
    }

    const body = await req.json();
    const { repoIdentifier, taskId, turns } = body;

    if (!repoIdentifier || !taskId || !turns) {
      return NextResponse.json({ error: 'Missing required configuration fields (Repo or TaskID)' }, { status: 400 });
    }

    const repoMatch = repoIdentifier.replace('https://github.com/', '').split('/');
    if (repoMatch.length < 2) {
       return NextResponse.json({ error: 'Invalid repository format. Use owner/repo' }, { status: 400 });
    }
    const owner = repoMatch[0];
    const repo = repoMatch[1].replace('.git', '');

    const headers = {
      'Authorization': `Bearer ${githubToken}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    };

    // 1. Get Repo Details to find the default branch
    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    const repoData = await repoRes.json();
    if (!repoRes.ok) throw new Error(`Failed to get repo info: ${repoData.message}`);
    const defaultBranch = repoData.default_branch || 'main';

    // 2. Get the SHA of the default branch
    const refRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${defaultBranch}`, { headers });
    const refData = await refRes.json();
    if (!refRes.ok) throw new Error(`Failed to get base branch SHA: ${refData.message}`);
    const baseSha = refData.object.sha;

    // 3. Create a new branch
    const newBranchName = `rating-data-${taskId}`;
    const createBranchRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        ref: `refs/heads/${newBranchName}`,
        sha: baseSha
      })
    });
    const createBranchData = await createBranchRes.json();
    if (!createBranchRes.ok) throw new Error(`Failed to create branch: ${createBranchData.message}`);

    // 4. Put the file into the new branch
    const payload = { taskId, timestamp: new Date().toISOString(), turns };
    const fileName = `data/rating_${taskId}.json`; 
    const base64Content = Buffer.from(JSON.stringify(payload, null, 2)).toString('base64');

    const putFileRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${fileName}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: `Add RLHF rating data ${taskId}`,
        content: base64Content,
        branch: newBranchName
      })
    });
    const putFileData = await putFileRes.json();
    if (!putFileRes.ok) throw new Error(`Failed to upload file: ${putFileData.message}`);

    // 5. Create the Pull Request
    const createPrRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: `Add RLHF rating data ${taskId}`,
        head: newBranchName,
        base: defaultBranch,
        body: `Automated PR containing new RLHF rating data.\n\nTask ID: \`${taskId}\``
      })
    });
    const createPrData = await createPrRes.json();
    if (!createPrRes.ok) throw new Error(`Failed to create PR: ${createPrData.message}`);

    return NextResponse.json({ 
      success: true, 
      fileName, 
      url: createPrData.html_url 
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    console.error('Submit PR error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
