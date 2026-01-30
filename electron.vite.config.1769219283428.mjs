// electron.vite.config.mjs
import { resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import vue from "@vitejs/plugin-vue";
var __electron_vite_injected_dirname = "D:\\workspace\\electron-code\\electron-app";
var electron_vite_config_default = defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    // 👇 关键修改：排除 @electron-toolkit/preload
    plugins: [
      externalizeDepsPlugin({
        exclude: ["@electron-toolkit/preload"]
      })
    ]
  },
  renderer: {
    build: {
      rollupOptions: {
        input: {
          index: resolve(__electron_vite_injected_dirname, "src/renderer/index.html"),
          splash: resolve(__electron_vite_injected_dirname, "src/renderer/splash.html")
        }
      }
    },
    resolve: {
      alias: {
        "@": resolve("src/renderer/src")
      }
    },
    plugins: [vue()],
    server: {
      host: "127.0.0.1",
      // hmr: {
      //   clientPort: 3000
      // },
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8070",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, "")
        }
      }
    }
  }
});
export {
  electron_vite_config_default as default
};
