// Makes Chromium draw WebGL in software, so that the 3D can is there on a machine without a graphics card.
export const SOFTWARE_WEBGL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
