'use strict'


var NEED_MORE = require('../common/utils').NEED_MORE
var DONE = require('../common/utils').DONE
var FAIL = require('../common/utils').FAIL
var readUInt32BE = require('../common/read_le_be').readUInt32BE
var miafFtyp = require('../common/miaf_ftyp_parser')
var miafMeta = require('../common/miaf_meta_parser')


// HEIF treats Exif orientation as informational. Both libheif and libvips
// ignore it even when irot and imir are absent. Chrome and Firefox do the
// same for AVIF. An Exif fallback could report a rotation they don't apply.
function MiafParser () {
  this.partial_buffer = new Uint8Array(8)
  this.buffered_bytes = 0
  this.bytes_left = 0
  this.status = NEED_MORE
  this.data_parser = null
  this.file_type = null
  this.result = undefined
}


MiafParser.prototype.push = function (chunk) {
  var chunk_offset = 0

  while (this.status === NEED_MORE && chunk_offset < chunk.length) {
    if (this.bytes_left > 0) {
      var start = chunk_offset
      var bytes_to_read = Math.min(this.bytes_left, chunk.length - chunk_offset)
      this.bytes_left -= bytes_to_read
      chunk_offset += bytes_to_read

      if (!this.data_parser) continue
      this.data_parser.push(chunk.subarray(start, chunk_offset))
      if (this.data_parser.getStatus() === NEED_MORE && this.bytes_left > 0) continue

      var data = this.data_parser.getResult()
      this.data_parser = null
      if (!data) {
        this.status = FAIL
        return
      }

      if (!this.file_type) {
        this.file_type = data
        continue
      }

      this.result = {
        width: data.width,
        height: data.height,
        type: this.file_type.type,
        mime: this.file_type.mime,
        wUnits: 'px',
        hUnits: 'px'
      }
      if (data.variants.length > 1) this.result.variants = data.variants
      if (data.orientation) this.result.orientation = data.orientation
      this.status = DONE
      return
    }

    var read_buffer = chunk
    var read_offset = chunk_offset

    if (this.buffered_bytes > 0 || chunk.length - chunk_offset < 8) {
      var bytes_to_copy = Math.min(8 - this.buffered_bytes, chunk.length - chunk_offset)
      for (var i = 0; i < bytes_to_copy; i++) this.partial_buffer[this.buffered_bytes++] = chunk[chunk_offset++]
      if (this.buffered_bytes < 8) return

      read_buffer = this.partial_buffer
      read_offset = 0
      this.buffered_bytes = 0
    } else {
      chunk_offset += 8
    }

    var box_size = readUInt32BE(read_buffer, read_offset)
    var box_type = String.fromCharCode(
      read_buffer[read_offset + 4], read_buffer[read_offset + 5],
      read_buffer[read_offset + 6], read_buffer[read_offset + 7]
    )

    // Only ordinary 32-bit box sizes and metadata preceding mdat are supported.
    if (box_size < 8 || box_type === 'mdat') {
      this.status = FAIL
      return
    }

    this.bytes_left = box_size - 8

    if (!this.file_type) {
      if (box_type !== 'ftyp') {
        this.status = FAIL
        return
      }
      this.data_parser = new miafFtyp.Parser(this.bytes_left)
    } else if (box_type === 'meta' && this.bytes_left > 0) {
      this.data_parser = new miafMeta.Parser(this.bytes_left)
    } else {
      continue
    }

    if (this.data_parser.getStatus() !== NEED_MORE) this.status = FAIL
  }
}


MiafParser.prototype.getStatus = function () {
  return this.status
}


MiafParser.prototype.getResult = function () {
  return this.result
}


exports.Parser = MiafParser
