'use strict'


const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { describe, it } = require('node:test')
const { NEED_MORE, DONE, str2arr } = require('../../lib/common/utils')
const { Parser } = require('../../lib/formats/avif')


function parse (...chunks) {
  const parser = new Parser()
  for (const chunk of chunks) parser.push(chunk)
  return parser.getResult()
}


const image = Buffer.from(str2arr((
  '\0\0\0\x14     ftyp avif \0\0\0\0 mif1' +
  '\0\0\0\x0C     free \0\0\0\0' +
  '\0\0\0\x7D     meta \0\0\0\0' +
  '  \0\0\0\x26   iinf \0\0\0\0 \0\x01' +
  '    \0\0\0\x18 infe \0\0\0\0 \0\xAA\0\0 Exif \0\0\0\0' +
  '  \0\0\0\x1E   iloc \0\0\0\0 \x44\0 \0\x01' +
  '    \0\xAA \0\0 \0\x01 \0\0\0\xA5 \0\0\0\x24' +
  '  \0\0\0\x2D   iprp' +
  '    \0\0\0\x25 ipco' +
  '      \0\0\0\x14 ispe \0\0\0\0 \0\0\0\xC0 \0\0\0\x80' +
  '      \0\0\0\x09 irot \x02' + // Orientation = 3, deliberately different from EXIF.
  '\0\0\0\x2C     mdat' +
  '  \0\0\0\x06 Exif \0\0' +
  '  MM \0\x2A \0\0\0\x08 \0\x01' +
  '  \x01\x12 \0\x03 \0\0\0\x01 \0\x06\0\0' + // Orientation = 6.
  '  \0\0\0\0'
).replace(/ /g, '')))

const expected = { width: 192, height: 128, type: 'avif', mime: 'image/avif', wUnits: 'px', hUnits: 'px', orientation: 3 }


describe('AVIF', function () {
  it('should detect AVIF', function () {
    const file = path.join(__dirname, '..', 'fixtures', 'iojs_logo.avif')
    const size = parse(fs.readFileSync(file))

    assert.deepStrictEqual(size, {
      width: 367,
      height: 187,
      type: 'avif',
      mime: 'image/avif',
      wUnits: 'px',
      hUnits: 'px'
    })
  })


  it('should detect AVIF orientation from irot/imir', function () {
    const file = path.join(__dirname, '..', 'fixtures', 'Rot3Mir1-1.5x.avif')
    const size = parse(fs.readFileSync(file))

    assert.deepStrictEqual(size, {
      width: 192,
      height: 192,
      type: 'avif',
      mime: 'image/avif',
      wUnits: 'px',
      hUnits: 'px',
      orientation: 5
    })
  })


  it('should ignore EXIF orientation when there are no container transforms', function () {
    const file = path.join(__dirname, '..', 'fixtures', 'Exif5-1.5x.avif')
    const size = parse(fs.readFileSync(file))

    assert.deepStrictEqual(size, {
      width: 192,
      height: 192,
      type: 'avif',
      mime: 'image/avif',
      wUnits: 'px',
      hUnits: 'px'
    })
  })


  it('should detect HEIC - image4.heic', function () {
    const file = path.join(__dirname, '..', 'fixtures', 'image4.heic')
    const size = parse(fs.readFileSync(file))

    assert.deepStrictEqual(size, {
      width: 700,
      height: 476,
      type: 'heic',
      mime: 'image/heic',
      wUnits: 'px',
      hUnits: 'px',
      variants: [
        { width: 700, height: 476 },
        { width: 700, height: 476 }
      ]
    })
  })


  it('should detect HEIC - MIAF002.heic', function () {
    const file = path.join(__dirname, '..', 'fixtures', 'MIAF002.heic')
    const size = parse(fs.readFileSync(file))

    assert.deepStrictEqual(size, {
      width: 2048,
      height: 2048,
      type: 'heif',
      mime: 'image/heif',
      wUnits: 'px',
      hUnits: 'px',
      variants: [
        { width: 2048, height: 2048 },
        { width: 160, height: 160 }
      ]
    })
  })


  it('should read tiled images with iloc version 1', function () {
    for (const [name, type, mime] of [['tiled.avif', 'avif', 'image/avif'], ['tiled.heic', 'heic', 'image/heic']]) {
      const file = path.join(__dirname, '..', 'fixtures', name)
      const size = parse(fs.readFileSync(file))

      assert.deepStrictEqual(size, {
        width: 1024,
        height: 768,
        type,
        mime,
        wUnits: 'px',
        hUnits: 'px',
        variants: [{ width: 512, height: 512 }, { width: 1024, height: 768 }],
        orientation: 1
      }, name)
    }
  })


  it('minimal AVIF file', function () {
    const buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    const size = parse(Buffer.from(buf))

    assert.strictEqual(size.width, 16909060)
  })


  it('minimal AVIF file + transforms', function () {
    const buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x42 meta \0\0\0\0 ' +
      '\0\0\0\x36 iprp ' +
      '\0\0\0\x2E ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08' +
      '\0\0\0\x09 imir \x00' +
      '\0\0\0\x09 irot \x03'
    ).replace(/ /g, ''))

    const size = parse(Buffer.from(buf))

    assert.strictEqual(size.orientation, 5)
  })


  it('should keep largest size in ispe', function () {
    const buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x58 meta \0\0\0\0 ' +
      '\0\0\0\x4C iprp ' +
      '\0\0\0\x44 ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x00\x00\x00\x30 \x00\x00\x00\x40' +
      '\0\0\0\x14 ispe \0\0\0\0 \x00\x00\x04\x00 \x00\x00\x00\x10' +
      '\0\0\0\x14 ispe \0\0\0\0 \x00\x00\x00\x10 \x00\x00\x05\x00'
    ).replace(/ /g, ''))

    const size = parse(Buffer.from(buf))

    assert.deepStrictEqual(size, {
      width: 16,
      height: 1280,
      type: 'avif',
      mime: 'image/avif',
      wUnits: 'px',
      hUnits: 'px',
      variants: [
        { width: 48, height: 64 },
        { width: 1024, height: 16 },
        { width: 16, height: 1280 }
      ]
    })
  })


  it('invalid format (mp4)', function () {
    const buf = str2arr((
      '\0\0\0\x10 ftyp 3gp5 \0\0\0\0' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)
  })


  it('coverage - invalid box lengths', function () {
    let buf

    buf = str2arr((
      '\0\0\0\x06 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)

    buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x06 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)

    buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x06 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)

    buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x06 ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)

    buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x06 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)
  })


  it('coverage - should not look past mdat', function () {
    const buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x0C mdat \0\0\0\0 ' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(parse(Buffer.from(buf)), undefined)
  })


  it('coverage - other fields', function () {
    const buf = str2arr((
      '\0\0\0\x14 ftyp avif \0\0\0\0 mif1' +
      '\0\0\0\x08 free ' +
      '\0\0\0\x0C free \0\0\0\0 ' +
      '\0\0\0\x54 meta \0\0\0\0 ' +
      '\0\0\0\x08 free ' +
      '\0\0\0\x40 iprp ' +
      '\0\0\0\x08 free ' +
      '\0\0\0\x30 ipco ' +
      '\0\0\0\x08 free ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08' +
      '\0\0\0\x0C free \0\0\0\0 '
    ).replace(/ /g, ''))

    const size = parse(Buffer.from(buf))

    assert.strictEqual(size.width, 16909060)
  })


  it('coverage - mime types', function () {
    let buf

    buf = str2arr((
      '\0\0\0\x14 ftyp hevc \0\0\0\0 msf1' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(
      parse(Buffer.from(buf)).mime,
      'image/heic-sequence'
    )

    buf = str2arr((
      '\0\0\0\x14 ftyp mif1 \0\0\0\0 avif' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(
      parse(Buffer.from(buf)).mime,
      'image/avif'
    )

    buf = str2arr((
      '\0\0\0\x14 ftyp msf1 \0\0\0\0 heix' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(
      parse(Buffer.from(buf)).mime,
      'image/heif-sequence'
    )

    buf = str2arr((
      '\0\0\0\x14 ftyp mif1 \0\0\0\0 heix' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(
      parse(Buffer.from(buf)).mime,
      'image/heif'
    )

    buf = str2arr((
      '\0\0\0\x14 ftyp mif1 \0\0\0\0 xxxx' +
      '\0\0\0\x30 meta \0\0\0\0 ' +
      '\0\0\0\x24 iprp ' +
      '\0\0\0\x1C ipco ' +
      '\0\0\0\x14 ispe \0\0\0\0 \x01\x02\x03\x04 \x05\x06\x07\x08'
    ).replace(/ /g, ''))

    assert.strictEqual(
      parse(Buffer.from(buf)).mime,
      'image/avif'
    )
  })


  it('should finish at the end of meta at every chunk boundary', function () {
    const data = new Uint8Array(image)
    const meta_end = image.indexOf('mdat') - 4

    for (let split = 0; split <= data.length; split++) {
      const parser = new Parser()
      parser.push(data.subarray(0, split))
      parser.push(new Uint8Array(0))
      assert.strictEqual(parser.getStatus(), split < meta_end ? NEED_MORE : DONE, 'split ' + split)
      assert.deepStrictEqual(parser.getResult(), split < meta_end ? undefined : expected, 'split ' + split)

      parser.push(data.subarray(split))
      assert.strictEqual(parser.getStatus(), DONE, 'split ' + split)
      assert.deepStrictEqual(parser.getResult(), expected, 'split ' + split)
    }

    const parser = new Parser()
    const chunk = new Uint8Array(1)
    for (const byte of image) {
      chunk[0] = byte
      parser.push(chunk)
      chunk[0] = 0
    }
    assert.deepStrictEqual(parser.getResult(), expected)
  })

  it('should skip a million empty boxes in one chunk without recursion', function () {
    const free = Buffer.from(str2arr('\0\0\0\x08free'))
    const padding = Buffer.alloc(1000000 * free.length).fill(free)
    const data = Buffer.concat([image.subarray(0, 20), padding, image.subarray(20)])
    const extent_offset = data.indexOf('iloc') + 18
    data.writeUInt32BE(data.readUInt32BE(extent_offset) + padding.length, extent_offset)
    const parser = new Parser()
    parser.push(data)

    assert.strictEqual(parser.getStatus(), DONE)
    assert.deepStrictEqual(parser.getResult(), expected)
  })
})
