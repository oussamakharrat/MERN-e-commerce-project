'use client'

import React, { useState } from 'react'
import GradientBlinds from '@/components/ui/gradient-blinds'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function BeamsDemoPage() {
  const [currentPreset, setCurrentPreset] = useState(0)
  
  const presets = [
    {
      name: 'Default',
      props: {
        beamWidth: 2,
        beamHeight: 15,
        beamNumber: 12,
        lightColor: '#ffffff',
        speed: 2,
        noiseIntensity: 1.75,
        scale: 0.2,
        rotation: 0
      }
    },
    {
      name: 'Ocean Waves',
      props: {
        beamWidth: 3,
        beamHeight: 20,
        beamNumber: 8,
        lightColor: '#00d4ff',
        speed: 1.5,
        noiseIntensity: 2.0,
        scale: 0.3,
        rotation: 45
      }
    },
    {
      name: 'Sunset Rays',
      props: {
        beamWidth: 1.5,
        beamHeight: 12,
        beamNumber: 16,
        lightColor: '#ff6b6b',
        speed: 3,
        noiseIntensity: 1.5,
        scale: 0.15,
        rotation: -30
      }
    },
    {
      name: 'Forest Light',
      props: {
        beamWidth: 2.5,
        beamHeight: 18,
        beamNumber: 6,
        lightColor: '#38ef7d',
        speed: 1,
        noiseIntensity: 2.5,
        scale: 0.4,
        rotation: 15
      }
    },
    {
      name: 'Neon Beams',
      props: {
        beamWidth: 1,
        beamHeight: 25,
        beamNumber: 20,
        lightColor: '#ff0080',
        speed: 4,
        noiseIntensity: 1.0,
        scale: 0.1,
        rotation: 0
      }
    },
    {
      name: 'Golden Hour',
      props: {
        beamWidth: 2,
        beamHeight: 14,
        beamNumber: 10,
        lightColor: '#ffd700',
        speed: 2.5,
        noiseIntensity: 1.8,
        scale: 0.25,
        rotation: 60
      }
    }
  ]

  const currentPresetData = presets[currentPreset]

  return (
    <div className="min-h-screen relative">
      {/* Beams Background */}
      <div className="fixed inset-0 -z-10">
        <GradientBlinds
          {...currentPresetData.props}
          className="w-full h-full"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold text-white mb-2">
              Three.js Beams Demo
            </h1>
            <p className="text-white/80 text-lg">
              Interactive 3D light beams with procedural noise animation
            </p>
          </div>
        </header>

        {/* Controls */}
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Beam Presets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset, index) => (
                    <Button
                      key={index}
                      variant={currentPreset === index ? "default" : "outline"}
                      onClick={() => setCurrentPreset(index)}
                      className="bg-white/20 hover:bg-white/30 border-white/30 text-white"
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Demo Content */}
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Feature Cards */}
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>3D Light Beams</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Procedurally generated light beams with real-time noise animation
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>WebGL Shaders</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Custom vertex and fragment shaders for advanced visual effects
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Procedural Noise</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Complex noise functions create organic, flowing animations
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Performance Optimized</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Hardware-accelerated rendering with efficient geometry merging
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Customizable</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Adjust beam count, size, color, speed, and noise intensity
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Three.js Powered</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/80">
                    Built with React Three Fiber for seamless React integration
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Current Preset Info */}
            <div className="mt-8">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
                <CardHeader>
                  <CardTitle>Current Preset: {currentPresetData.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-white/60">Light Color:</span>
                      <div className="flex items-center gap-2 mt-1">
                        <div
                          className="w-4 h-4 rounded border border-white/30"
                          style={{ backgroundColor: currentPresetData.props.lightColor }}
                        />
                        <p className="text-white">{currentPresetData.props.lightColor}</p>
                      </div>
                    </div>
                    <div>
                      <span className="text-white/60">Beam Count:</span>
                      <p className="text-white">{currentPresetData.props.beamNumber}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Speed:</span>
                      <p className="text-white">{currentPresetData.props.speed}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Noise:</span>
                      <p className="text-white">{currentPresetData.props.noiseIntensity}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Beam Width:</span>
                      <p className="text-white">{currentPresetData.props.beamWidth}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Beam Height:</span>
                      <p className="text-white">{currentPresetData.props.beamHeight}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Scale:</span>
                      <p className="text-white">{currentPresetData.props.scale}</p>
                    </div>
                    <div>
                      <span className="text-white/60">Rotation:</span>
                      <p className="text-white">{currentPresetData.props.rotation}°</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="p-6 text-center">
          <p className="text-white/60">
            Built with Three.js and React Three Fiber • Watch the beams flow and animate
          </p>
        </footer>
      </div>
    </div>
  )
}
