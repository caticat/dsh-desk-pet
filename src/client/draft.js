// One draft per DSH origin. Keep File objects in IndexedDB, never base64 in settings.
let connection
function open() {
  if (!connection) connection = new Promise((resolve,reject)=>{
    const request = window.indexedDB.open('dsh-desk-pet-maker',1)
    request.onupgradeneeded = () => request.result.createObjectStore('draft')
    request.onsuccess = () => resolve(request.result)
    request.onerror = request.onblocked = () => reject(Error('storage'))
  })
  return connection
}
export async function draftStore(value) {
  const db = await open()
  return new Promise((resolve,reject)=>{
    const tx = db.transaction('draft',value === undefined ? 'readonly' : 'readwrite')
    const store = tx.objectStore('draft')
    const request = value === undefined ? store.get('current') :
      value === null ? store.delete('current') : store.put(value,'current')
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = tx.onerror = () => reject(Error('storage'))
  })
}
