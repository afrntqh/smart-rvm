<template>
  <Teleport to="body">
    <Transition name="toast">
      <div 
        v-if="toast.show" 
        class="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 max-w-sm"
        :class="[
          toast.type === 'success' ? 'bg-green-600 text-white' : 
          toast.type === 'error' ? 'bg-red-500 text-white' : 
          toast.type === 'warning' ? 'bg-amber-500 text-white' :
          'bg-gray-800 text-white'
        ]"
      >
        <!-- Icon -->
        <div v-if="toast.type === 'success'" class="flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <div v-else-if="toast.type === 'error'" class="flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>
        <div v-else-if="toast.type === 'warning'" class="flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
        <div v-else class="flex-shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        
        <!-- Message -->
        <p class="text-sm font-medium flex-1">{{ toast.message }}</p>
        
        <!-- Close button -->
        <button 
          @click="hideToast" 
          class="flex-shrink-0 p-1 rounded-lg hover:bg-white/20 transition"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { reactive, watch } from 'vue';

const toast = reactive({
  show: false,
  message: '',
  type: 'info', // success, error, warning, info
  duration: 3000,
  timeout: null
});

// Show toast method - can be called from anywhere
const showToast = (message, type = 'info', duration = 3000) => {
  // Clear any existing timeout
  if (toast.timeout) {
    clearTimeout(toast.timeout);
  }
  
  toast.message = message;
  toast.type = type;
  toast.duration = duration;
  toast.show = true;
  
  // Auto-hide after duration
  toast.timeout = setTimeout(() => {
    hideToast();
  }, duration);
};

const hideToast = () => {
  toast.show = false;
  if (toast.timeout) {
    clearTimeout(toast.timeout);
  }
};

// Expose methods globally
if (typeof window !== 'undefined') {
  window.$toast = {
    success: (msg, dur) => showToast(msg, 'success', dur),
    error: (msg, dur) => showToast(msg, 'error', dur),
    warning: (msg, dur) => showToast(msg, 'warning', dur),
    info: (msg, dur) => showToast(msg, 'info', dur),
    hide: hideToast
  };
}

defineExpose({ showToast, hideToast });
</script>

<style scoped>
.toast-enter-active {
  animation: slideInUp 0.3s ease-out;
}

.toast-leave-active {
  animation: slideOutDown 0.3s ease-in;
}

@keyframes slideInUp {
  from {
    transform: translate(-50%, 100%);
    opacity: 0;
  }
  to {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}

@keyframes slideOutDown {
  from {
    transform: translate(-50%, 0);
    opacity: 1;
  }
  to {
    transform: translate(-50%, 100%);
    opacity: 0;
  }
}
</style>
