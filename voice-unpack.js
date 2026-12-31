// Decompression runs off the host event loop and ends after one archive.
import {workerData} from 'node:worker_threads'
import {writeFile} from 'node:fs/promises'
import path from 'node:path'
import bzip from 'seek-bzip'

const {tmp,ranges,bytes}=workerData
const tar=bzip.decode(Buffer.from(bytes.buffer,bytes.byteOffset,bytes.length),Buffer.alloc(workerData.expanded))
for(const [name,offset,length] of ranges){
  await writeFile(path.join(tmp,name),tar.subarray(offset,offset+length),{flag:'wx'})
}
