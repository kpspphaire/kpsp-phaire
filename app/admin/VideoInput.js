import { useState } from 'react';
import { PART, LIMIT } from '@/lib/video';

export default function VideoInput({ value, change, busy, setBusy }) {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  async function upload(event, replaceIndex = -1) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length || busy) return;
    const next = [...value], errors = [];
    setError('');
    setBusy(true);
    try {
      for (const [i, file] of files.entries()) {
        try {
          if (!['video/mp4', 'video/webm'].includes(file.type) || !file.size || file.size > LIMIT)
            throw new Error('Choose an MP4 or WebM file up to 60 MB.');
          let id = '', url;
          for (let offset = 0; offset < file.size; offset += PART) {
            const query = new URLSearchParams({ id, index: offset / PART, size: file.size });
            const body = file.slice(offset, offset + PART, file.type);
            const response = await fetch('/api/video?' + query, { method: 'POST', body });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.id) throw new Error(result.error || 'Upload failed. Please retry.');
            id = result.id;
            url = result.url;
            setProgress('Uploading ' + (i + 1) + ' of ' + files.length + ' - ' + Math.round((offset + body.size) * 100 / file.size) + '%');
          }
          if (!url) throw new Error('Incomplete upload. Please retry.');
          if (replaceIndex < 0) next.push(url);
          else next[replaceIndex] = url;
          change([...next]);
        } catch (e) {
          errors.push(file.name + ': ' + e.message);
        }
      }
      setError(errors.join(' '));
    } finally {
      setBusy(false);
    }
  }
  return <div style={{gridColumn:'1 / -1',display:'grid',gap:12,minWidth:0,padding:16,background:'#f3f7fb',borderRadius:14}}>
    <label>Add property videos (optional)
      <input type="file" multiple accept="video/mp4,video/webm" disabled={busy} onChange={e => upload(e)} />
    </label>
    <small>Select one or more MP4 or WebM files, up to 60 MB each. Save the property to apply changes.</small>
    {busy && <span role="status">{progress}</span>}
    {error && <span role="alert" style={{color:'#a32732'}}>{error}</span>}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,265px),1fr))',gap:14}}>
      {value.map((url, i) => <div key={url} style={{display:'grid',gap:8,minWidth:0}}>
        <video aria-label={'Video ' + (i + 1)} controls playsInline preload="metadata" src={url}
          style={{width:'100%',aspectRatio:'16/9',background:'#102039',borderRadius:12}} />
        <label>Replace video {i + 1}
          <input type="file" accept="video/mp4,video/webm" disabled={busy} onChange={e => upload(e, i)} />
        </label>
        <button type="button" disabled={busy} style={{justifySelf:'start',color:'#a32732',background:'white'}}
          onClick={() => change(value.filter((_, index) => index !== i))}>Remove video {i + 1}</button>
      </div>)}
    </div>
  </div>;
}
