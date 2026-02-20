<template>
  <div class="min-h-screen bg-white text-gray-900 relative">
    <!-- 🌐 Global Language Selector -->
    <LanguageSelector />

    <!-- 🧭 Page Content with Transitions -->
    <router-view v-slot="{ Component, route }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </router-view>

    <!-- 🔔 Toast Notifications -->
    <ToastNotification />
  </div>
</template>

<script setup>
import LanguageSelector from "./components/LanguageSelector.vue";
import ToastNotification from "./components/ToastNotification.vue";
</script>

<style>
/* Page Transitions are defined in style.css */
</style>
