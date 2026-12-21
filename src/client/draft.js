// Slots are scoped to the DSH origin. Keep File objects in IndexedDB, never base64 in settings.
let connection
function open() {
  if (!connection) connection = new Promise((resolve,reject)=>{
    const request = window.indexedDB.open('dsh-desk-pet-maker',1)
    request.onupgradeneeded = () => request.result.createObjectStore('draft')
    let blocked = false
    request.onsuccess = () => {
      const db = request.result
      if (blocked) return db.close()
      db.onversionchange = () => { db.close(); connection = null }
      db.onclose = () => { connection = null }
      resolve(db)
    }
    request.onerror = request.onblocked = () => {
      blocked = true
      reject(Error('storage'))
    }
  }).catch(error => {
    connection = null
    throw error
  })
  return connection
}
export async function draftStore(value,key="current",createOnly=false) {
  const db = await open()
  return new Promise((resolve,reject)=>{
    const tx = db.transaction('draft',value === undefined ? 'readonly' : 'readwrite')
    const store = tx.objectStore('draft')
    const request = value === undefined ? store.get(key) :
      value === null ? store.delete(key) : createOnly ? store.add(value,key) : store.put(value,key)
    const timer=value!==undefined && window.setTimeout?.(()=>{
      try { tx.abort() } catch { /* already committed */ }
      reject(Error('draft.error'))
    },15000)
    function done(){if(timer)window.clearTimeout?.(timer)}
    tx.oncomplete = () => {done();resolve(request.result)}
    tx.onabort = tx.onerror = () => {done();reject(Error(request.readyState==='done' && request.error?.name==='ConstraintError'?'hub.occupied':'draft.error'))}
  })
}
