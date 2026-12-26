import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { FiArrowLeft, FiImage, FiClock, FiVideo, FiUploadCloud, FiRefreshCw, FiSend, FiX } from 'react-icons/fi'
import axios from 'axios'
import { serverUrl } from '../App'
import { setPostData } from '../redux/postSlice'
import { setCurrentUserStory } from '../redux/storySlice'
import { setLoopData } from '../redux/loopSlice'
import store from '../redux/store'
import DemoStudio from '../components/DemoStudio'
import './upload.css'

const formats = [
  { id: 'post', label: 'Post', description: 'A photo or video for your feed', icon: FiImage },
  { id: 'story', label: 'Story', description: 'A moment for 24 hours', icon: FiClock },
  { id: 'loop', label: 'Reel', description: 'A short video in Loops', icon: FiVideo }
]
const maxSize = 50 * 1024 * 1024

function Upload() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const input = useRef(null)
  const request = useRef(null)
  const [type, setType] = useState('post')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState(null)
  const busy = progress !== null
  const selected = formats.find(f => f.id === type)

  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  useEffect(() => () => request.current?.abort(), [])

  function chooseFile(candidate, format = type) {
    if (!candidate || busy) return
    if (!/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/.test(candidate.type)) {
      setError('Choose a JPG, PNG, WebP, GIF, MP4, WebM or MOV file.')
      return
    }
    if (format === 'loop' && !candidate.type.startsWith('video/')) {
      setError('Reels require a video file.')
      return
    }
    if (candidate.size > maxSize) { setError('File must be 50 MB or smaller.'); return }
    setFile(candidate)
    setError('')
  }

  function changeType(next) {
    if (busy) return
    setType(next)
    setError('')
    if (next === 'loop' && file?.type.startsWith('image/')) setFile(null)
  }

  async function publish() {
    if (!file || busy) return
    setError('')
    setProgress(0)
    const controller = new AbortController()
    request.current = controller
    const data = new FormData()
    data.append('media', file)
    data.append('mediaType', file.type.startsWith('image/') ? 'image' : 'video')
    if (type !== 'story') data.append('caption', caption.trim())
    try {
      const res = await axios.post(serverUrl + '/api/' + type + '/upload', data, {
        withCredentials: true, signal: controller.signal, timeout: 180000,
        onUploadProgress: e => { if (e.total) setProgress(Math.round(e.loaded * 100 / e.total)) }
      })
      if (type === 'post') dispatch(setPostData(prevPosts(res.data)))
      if (type === 'story') dispatch(setCurrentUserStory(res.data))
      if (type === 'loop') dispatch(setLoopData(prevLoops(res.data)))
      navigate(type === 'loop' ? '/loops' : '/')
    } catch (err) {
      setError(axios.isCancel(err) ? 'Upload cancelled.' : err.response?.data?.message || 'Upload failed. Check your connection and try again.')
    } finally {
      request.current = null
      setProgress(null)
    }
  }

  // Update collections through the current store state to include recent changes.
  function prevPosts(item) { return [item, ...(store.getState().post.postData || [])] }
  function prevLoops(item) { return [item, ...(store.getState().loop.loopData || [])] }

  return <main className="upload-page">
    <header className="upload-header">
      <button className="upload-back" onClick={() => navigate('/')} disabled={busy} aria-label="Back to home"><FiArrowLeft/></button>
      <div><span className="upload-kicker">CREATOR STUDIO</span><h1>Create media</h1></div>
    </header>
    <div className="upload-layout">
      <section className="upload-editor">
        <div className="upload-formats" aria-label="Media format">
          {formats.map(({ id, label, icon: Icon }) => <button key={id} disabled={busy} aria-pressed={type === id}
            className={type === id ? 'chosen' : ''} onClick={() => changeType(id)}><Icon/>{label}</button>)}
        </div>
        <p className="upload-description">{selected.description}</p>
        <input ref={input} type="file" hidden accept={type === 'loop' ? 'video/mp4,video/webm,video/quicktime' : 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime'}
          onChange={e => { chooseFile(e.target.files?.[0]); e.target.value = '' }}/>
        <div className={'upload-drop ' + (dragging ? 'dragging' : '') + (file ? ' has-file' : '')}
          onDragOver={e => { e.preventDefault(); if (!busy) setDragging(true) }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) }}
          onDrop={e => { e.preventDefault(); setDragging(false); chooseFile(e.dataTransfer.files[0]) }}>
          {file && preview ? <>
            {file.type.startsWith('video/') ? <video src={preview} controls playsInline/> : <img src={preview} alt="Selected media preview"/>}
            <button className="upload-remove" disabled={busy} onClick={() => setFile(null)} aria-label="Remove media"><FiX/></button>
          </> : <div className="upload-prompt">
            <div className="upload-art"><FiUploadCloud/></div>
            <h2>Drop your media here</h2><p>or select a file from your device</p>
            <button className="upload-browse" onClick={() => input.current.click()}>Browse files</button>
          </div>}
        </div>
        {file && <div className="upload-filebar"><span title={file.name}>{file.name}</span>
          <button disabled={busy} onClick={() => input.current.click()}><FiRefreshCw/> Replace</button></div>}
        {type !== 'story' && <label className="upload-caption">Caption <span>{caption.length}/500</span>
          <textarea value={caption} maxLength={500} onChange={e => setCaption(e.target.value)} disabled={busy} placeholder="Write something about your moment…"/>
        </label>}
        {error && <p className="upload-error" role="alert">{error}</p>}
        {busy && <div className="upload-progress" role="status"><div><i style={{ width: progress + '%' }}/></div>
          <span>{progress === 100 ? 'Processing media…' : 'Uploading ' + progress + '%'}</span>
          <button onClick={() => request.current?.abort()}>Cancel</button></div>}
        <button className="upload-publish" disabled={!file || busy} onClick={publish}><FiSend/> {busy ? 'Publishing…' : 'Publish ' + selected.label}</button>
      </section>
      <aside className="upload-tips">
        <span className="upload-kicker">FORMAT GUIDE</span><h2>Make it yours</h2>
        {formats.map(({ id, label, description, icon: Icon }) => <button key={id} disabled={busy} className={type === id ? 'active' : ''} onClick={() => changeType(id)}>
          <Icon/><span><strong>{label}</strong><small>{description}</small></span></button>)}
        <p>Images and videos up to 50 MB. Reels require a video.</p>
      </aside>
    </div>
    <div className="upload-ideas"><DemoStudio kind="create" onIdea={idea => {
      changeType(idea.type)
      setCaption(idea.type === 'story' ? '' : idea.caption)
    }}/></div>
  </main>
}
export default Upload
