<template>
  <nav class="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around py-2 shadow-lg z-50">
    <!-- Home Button -->
    <button 
      @click="goTo('/home-page')" 
      class="flex flex-col items-center text-gray-600 hover:text-green-600 transition-all duration-200 group relative"
      :class="{ 'text-green-600': isActive('/home-page') }"
    >
      <div class="absolute -top-5 bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -translate-y-2 group-hover:translate-y-0">
        Home
      </div>
      <HomeIcon class="w-7 h-7 transition-transform group-hover:scale-110 group-active:scale-90" />
      <span class="text-[10px] mt-0.5">{{ t('nav.home') }}</span>
      <!-- Active indicator -->
      <div v-if="isActive('/home-page')" class="absolute -bottom-1 w-8 h-0.5 bg-green-600 rounded-full"></div>
    </button>

    <!-- Scan Button (Center - Prominent) -->
    <button 
      class="flex items-center justify-center bg-green-600 text-white rounded-full w-14 h-14 -mt-6 shadow-lg hover:bg-green-700 transition-all duration-200 group active:scale-95"
      @click="handleScan"
    >
      <CameraIcon class="w-8 h-8 transition-transform group-hover:scale-110 group-active:scale-90" />
      <!-- Pulse ring effect on hover -->
      <span class="absolute inset-0 rounded-full bg-green-400 opacity-0 group-hover:opacity-30 group-hover:animate-ping"></span>
    </button>

    <!-- Profile Button -->
    <button 
      @click="goTo('/profile')" 
      class="flex flex-col items-center text-gray-600 hover:text-green-600 transition-all duration-200 group relative"
      :class="{ 'text-green-600': isActive('/profile') }"
    >
      <div class="absolute -top-5 bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -translate-y-2 group-hover:translate-y-0">
        Profile
      </div>
      <UserIcon class="w-7 h-7 transition-transform group-hover:scale-110 group-active:scale-90" />
      <span class="text-[10px] mt-0.5">{{ t('nav.profile') }}</span>
      <!-- Active indicator -->
      <div v-if="isActive('/profile')" class="absolute -bottom-1 w-8 h-0.5 bg-green-600 rounded-full"></div>
    </button>
  </nav>
</template>

<script setup>
import { useRouter, useRoute } from "vue-router";
import { CameraIcon, HomeIcon, UserIcon } from "lucide-vue-next";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const router = useRouter();
const route = useRoute();

const goTo = (path) => router.push(path);

const isActive = (path) => {
  return route.path === path;
};

const handleScan = () => {
  // Show toast notification for scan feature
  if (window.$toast) {
    window.$toast.info('Scan feature coming soon!', 2000);
  }
  // Placeholder for scan functionality
  console.log('Scan button clicked');
};
</script>

<style scoped>
/* Smooth shadow transition */
nav {
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08);
}

/* Prevent text selection on buttons */
button {
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

/* Smooth background transition */
button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: transparent;
  border-radius: inherit;
  transition: background 0.2s;
}

button:active::before {
  background: rgba(0, 0, 0, 0.05);
}
</style>
