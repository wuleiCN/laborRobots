// electron.vite.config.mjs
import { resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import vue from "@vitejs/plugin-vue";
var electron_vite_config_default = defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        "@": resolve("src/renderer/src")
      }
    },
    plugins: [vue()],
    server: {
      host: "127.0.0.1",
      hmr: {
        clientPort: 3e3
      },
      proxy: {
        "/api": {
          //这里如实添加自己的后端接口前缀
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
