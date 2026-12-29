'use strict'


const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { describe, it } = require('node:test')
const { NEED_MORE, DONE, FAIL, str2arr } = require('../../lib/common/utils')
const meta = require('../../lib/common/miaf_meta_parser')


const iprp_box = str2arr((
  '\0\0\0\x5E     iprp ' +
  '  \0\0\0\x56   ipco ' +
  '    \0\0\0\x14 ispe \0\0\0\0 \0\0\0\x30 \0\0\0\x40' +
  '    \0\0\0\x14 ispe \0\0\0\0 \0\0\x04\0 \0\0\0\x10' +
  '    \0\0\0\x14 ispe \0\0\0\0 \0\0\0\x10 \0\0\x05\0' +
  '    \0\0\0\x09 imir \0' +
  '    \0\0\0\x09 irot \x03'
).replace(/ /g, ''))

const expected_result = {
  width: 16,
  height: 1280,
  orientation: 5,
  variants: [{ width: 48, height: 64 }, { width: 1024, height: 16 }, { width: 16, height: 1280 }]
}


describe('MIAF meta parser', function () {
  it('should read AVIF and HEIC metadata from reusable one-byte chunks', function () {
    const fixtures = [
      ['iojs_logo.avif', 367, 187, null, [[367, 187]]],
      ['Rot3Mir1-1.5x.avif', 192, 192, 5, [[192, 192]]],
      ['Exif5-1.5x.avif', 192, 192, null, [[192, 192]]],
      ['image4.heic', 700, 476, null, [[700, 476], [700, 476]]],
      ['MIAF002.heic', 2048, 2048, null, [[2048, 2048], [160, 160]]]
    ]

    for (const [name, width, height, orientation, sizes] of fixtures) {
      const image = fs.readFileSync(path.join(__dirname, '..', 'fixtures', name))
      const box_offset = image.indexOf('meta') - 4
      const data = image.subarray(box_offset + 8, box_offset + image.readUInt32BE(box_offset))
      const parser = new meta.Parser(data.length)
      const chunk = new Uint8Array(1)

      for (const byte of data) {
        chunk[0] = byte
        parser.push(chunk)
        chunk[0] = 0
      }

      parser.push(chunk)
      assert.strictEqual(parser.getStatus(), DONE, name)
      assert.deepStrictEqual(parser.getResult(), {
        width,
        height,
        orientation,
        variants: sizes.map(([width, height]) => ({ width, height }))
      }, name)
    }
  })

  it('should handle every chunk boundary', function () {
    const data = [0, 0, 0, 0, ...iprp_box]

    for (let split = 0; split <= data.length; split++) {
      const parser = new meta.Parser(data.length)
      parser.push(data.slice(0, split))
      parser.push([])

      if (split < data.length) {
        assert.strictEqual(parser.getStatus(), NEED_MORE, 'split ' + split)
        assert.strictEqual(parser.getResult(), undefined)
      }

      parser.push(data.slice(split))
      assert.strictEqual(parser.getStatus(), DONE, 'split ' + split)
      assert.deepStrictEqual(parser.getResult(), expected_result, 'split ' + split)
    }
  })

  it('should limit the total number of ispe entries to 100 across containers', function () {
    const ispe = '\0\0\0\x14 ispe \0\0\0\0 \0\0\0\xC0 \0\0\0\x80'

    for (const counts of [[100], [101], [50, 50], [50, 51]]) {
      const boxes = counts.map(count => {
        const box = Buffer.from(str2arr((
          '\0\0\0\0 iprp \0\0\0\0 ipco' + ispe.repeat(count)
        ).replace(/ /g, '')))
        box.writeUInt32BE(box.length, 0)
        box.writeUInt32BE(box.length - 8, 8)
        return box
      })
      const parser = new meta.Parser(4 + boxes.reduce((size, box) => size + box.length, 0))
      parser.push([0, 0, 0, 0])
      for (const box of boxes) parser.push(box)

      const over_limit = counts.reduce((sum, count) => sum + count, 0) > 100
      assert.strictEqual(parser.getStatus(), over_limit ? FAIL : DONE)
      assert.strictEqual(parser.variants.length, 100)
      if (over_limit) assert.strictEqual(parser.getResult(), undefined)
    }
  })

  it('should apply rotations and mirrors in file order', function () {
    const data = Buffer.from([0, 0, 0, 0, ...iprp_box])
    const first_offset = data.indexOf('imir')
    const second_offset = data.indexOf('irot')

    for (const [first, second, orientations] of [
      ['irot', 'free', [1, 8, 3, 6]],
      ['imir', 'irot', [4, 7, 2, 5]],
      ['irot', 'imir', [4, 5, 2, 7]]
    ]) {
      data.write(first + '\0', first_offset)
      data.write(second + '\0', second_offset)
      const angle_offset = data.indexOf('irot') + 4

      for (let turns = 0; turns < 4; turns++) {
        data[angle_offset] = turns
        const parser = new meta.Parser(data.length)
        parser.push(data)

        assert.strictEqual(parser.getStatus(), DONE)
        assert.strictEqual(parser.getResult().orientation, orientations[turns])
      }
    }
  })

  it('should finish empty metadata and containers without a size result', function () {
    for (const boxes of ['', '\0\0\0\x08 iprp']) {
      const data = str2arr(('\0\0\0\0' + boxes).replace(/ /g, ''))
      const parser = new meta.Parser(data.length)
      parser.push(data)

      assert.strictEqual(parser.getStatus(), DONE)
      assert.strictEqual(parser.getResult(), undefined)
    }
  })

  it('should reject invalid box sizes and fields extending past their box', function () {
    const valid = Buffer.from([0, 0, 0, 0, ...iprp_box])
    const invalid = []
    for (const [type, size] of [
      ['iprp', 7], ['ipco', 0], ['ispe', 1], ['ipco', valid.length],
      ['ispe', 19], ['irot', 8], ['imir', 8]
    ]) {
      const data = Buffer.from(valid)
      data.writeUInt32BE(size, data.indexOf(type) - 4)
      invalid.push(data)
    }
    invalid.push(Buffer.concat([valid, Buffer.alloc(3)]))

    for (const data of invalid) {
      const parser = new meta.Parser(data.length)
      parser.push(data)
      assert.strictEqual(parser.getStatus(), FAIL)
      assert.strictEqual(parser.getResult(), undefined)

      parser.push(valid)
      assert.strictEqual(parser.getStatus(), FAIL)
    }
  })

  it('should skip large unknown boxes', function () {
    const padding_size = 0x80000000
    const padding = Buffer.alloc(4096)
    Buffer.from(iprp_box).copy(padding)
    const header = Buffer.from(str2arr('\0\0\0\0\0\0\0\0free'))
    header.writeUInt32BE(8 + padding_size, 4)

    const parser = new meta.Parser(header.length + padding_size + iprp_box.length)
    parser.push(header)

    for (let skipped = 0; skipped < padding_size; skipped += padding.length) parser.push(padding)

    assert.strictEqual(parser.getStatus(), NEED_MORE)
    assert.deepStrictEqual(parser.variants, [])
    parser.push(iprp_box)
    assert.strictEqual(parser.getStatus(), DONE)
    assert.deepStrictEqual(parser.getResult(), expected_result)
  })
})
