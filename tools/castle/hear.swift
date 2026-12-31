// Is anything said in a recording? Read by the Mac's own dictation models: nothing leaves the machine, nothing is downloaded.
// swiftc -parse-as-library -O hear.swift -o hear && ./hear ja-JP loop.wav ...   (macOS 26). Give it stretches of 10 to 15 seconds, one language after another; it is duller than an ear, so any word it finds is reason enough to cut again
import AVFoundation
import Foundation
import Speech

@main struct Hear {
  static func main() async throws {
    let args = CommandLine.arguments, locale = Locale(identifier: args[1])
    func make() -> DictationTranscriber { DictationTranscriber(locale: locale, contentHints: [.farField], transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange, .transcriptionConfidence]) }
    let probe = make(); var status = await AssetInventory.status(forModules: [probe]); if status != .installed { let ok = try? await AssetInventory.reserve(locale: locale); status = await AssetInventory.status(forModules: [probe]); print("reserved:", ok as Any, "status now:", status) }
    if status != .installed { let need = try await AssetInventory.assetInstallationRequest(supporting: [probe]); print("would have to download something:", need != nil); if need != nil { return } }
    for path in args[2...] {
      let t = make(), file = try AVAudioFile(forReading: URL(fileURLWithPath: path)), a = SpeechAnalyzer(modules: [t])
      let read = Task { var out: [String] = []; for try await r in t.results where r.isFinal { for run in r.text.runs { let s = String(r.text[run.range].characters).trimmingCharacters(in: .whitespaces); if s.isEmpty { continue }; let c = run.transcriptionConfidence ?? -1, q = run.audioTimeRange; out.append(String(format: "  %6.2f-%6.2f  %.2f  ", q?.start.seconds ?? -1, q?.end.seconds ?? -1, c) + s) } }; return out }
      if let last = try await a.analyzeSequence(from: file) { try await a.finalizeAndFinish(through: last) } else { await a.cancelAndFinishNow() }
      let out = try await read.value; print("\((path as NSString).lastPathComponent) [\(args[1])]:", out.isEmpty ? "nothing said" : "\n" + out.joined(separator: "\n"))
    }
  }
}
