// pictures and a sound become an mp4: encode <out.mp4> <fps> <w> <h> <Mbit/s> <sound.wav> <list.txt>
import AVFoundation; import CoreImage; import Foundation; import VideoToolbox
let a = CommandLine.arguments, out = URL(fileURLWithPath: a[1]), fps = Int32(a[2])!, W = Int(a[3])!, H = Int(a[4])!, rate = Double(a[5])! * 1e6, files = try String(contentsOfFile: a[7], encoding: .utf8).split(separator: "\n").map(String.init)
try? FileManager.default.removeItem(at: out)
let w = try AVAssetWriter(outputURL: out, fileType: .mp4); w.shouldOptimizeForNetworkUse = true
let v = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: rate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: Int(fps) * 2, AVVideoExpectedSourceFrameRateKey: Int(fps), AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC, AVVideoAllowFrameReorderingKey: true]])
v.expectsMediaDataInRealTime = false
let px = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: v, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H, kCVPixelBufferMetalCompatibilityKey as String: true])
let s = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 224000]); s.expectsMediaDataInRealTime = false
w.add(v); w.add(s)
let asset = AVURLAsset(url: URL(fileURLWithPath: a[6])), reader = try AVAssetReader(asset: asset), sem = DispatchSemaphore(value: 0); var track: AVAssetTrack!
Task { track = try await asset.loadTracks(withMediaType: .audio)[0]; sem.signal() }; sem.wait()
let ro = AVAssetReaderTrackOutput(track: track, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false]); reader.add(ro); reader.startReading()
guard w.startWriting() else { fatalError("\(String(describing: w.error))") }; w.startSession(atSourceTime: .zero)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!, r709 = CGColorSpace(name: CGColorSpace.itur_709)!, ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.extendedLinearSRGB)!, .cacheIntermediates: false]), g = DispatchGroup(); var n = 0
g.enter(); v.requestMediaDataWhenReady(on: DispatchQueue(label: "v")) {
  while v.isReadyForMoreMediaData {
    if n >= files.count { v.markAsFinished(); g.leave(); return }
    autoreleasepool {
      guard let im0 = CIImage(contentsOf: URL(fileURLWithPath: files[n])) else { fatalError("cannot read \(files[n])") }
      let k = CGFloat(H) / im0.extent.height, im = abs(k - 1) < 1e-4 ? im0 : im0.clampedToExtent().applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": k, "inputAspectRatio": CGFloat(W) / (im0.extent.width * k)])
      var b: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, px.pixelBufferPool!, &b)
      ctx.render(im, to: b!, bounds: CGRect(x: 0, y: 0, width: W, height: H), colorSpace: srgb)
      CVBufferSetAttachment(b!, kCVImageBufferColorPrimariesKey, kCVImageBufferColorPrimaries_ITU_R_709_2, .shouldPropagate); CVBufferSetAttachment(b!, kCVImageBufferTransferFunctionKey, kCVImageBufferTransferFunction_ITU_R_709_2, .shouldPropagate); CVBufferSetAttachment(b!, kCVImageBufferYCbCrMatrixKey, kCVImageBufferYCbCrMatrix_ITU_R_709_2, .shouldPropagate)
      if !px.append(b!, withPresentationTime: CMTime(value: Int64(n), timescale: fps)) { fatalError("\(String(describing: w.error))") }
      n += 1
    }
  }
}
g.enter(); s.requestMediaDataWhenReady(on: DispatchQueue(label: "s")) { while s.isReadyForMoreMediaData { if let b = ro.copyNextSampleBuffer() { s.append(b) } else { s.markAsFinished(); g.leave(); return } } }
g.wait(); w.finishWriting { sem.signal() }; sem.wait()
print(w.status == .completed ? "ok" : "failed \(String(describing: w.error))", n, "pictures", String(format: "%.1f s", Double(n) / Double(fps)), String(format: "%.1f MB", Double((try? FileManager.default.attributesOfItem(atPath: a[1])[.size] as? Int) ?? 0) / 1e6))
