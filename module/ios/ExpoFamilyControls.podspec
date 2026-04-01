require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name = 'ExpoFamilyControls'
  s.version = package['version']
  s.summary = package['description'] || 'Sanitized Expo Family Controls example module'
  s.description = 'Local Expo module example for iOS Family Controls integration.'
  s.license = package['license']
  s.author = package['author']
  s.homepage = 'https://example.com/expo-family-controls'
  s.platforms = {
    :ios => '16.0'
  }
  s.swift_version = '5.9'
  s.source = { git: 'https://github.com/expo/expo.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = '**/*.{h,m,swift}'
end