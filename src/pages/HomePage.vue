<template>
  <div class="flex flex-col min-h-screen bg-gradient-to-b from-green-50 to-white pb-24">
    <UserGreeting :user="user" />
    <section class="px-6 mt-20"></section>

    <section class="relative w-full max-w-md mx-auto mt-4">
      <Swiper
        :modules="[Autoplay, Pagination]"
        :autoplay="{ delay: 2500, disableOnInteraction: false }"
        :pagination="{ clickable: true }"
        loop
        class="rounded-2xl overflow-hidden shadow-lg"
      >
        <SwiperSlide v-for="(img, i) in sliderImages" :key="i" class="h-44 md:h-56 w-full">
          <img :src="img" alt="Banner" class="w-full h-full object-cover" />
        </SwiperSlide>
      </Swiper>
    </section>

    <section class="flex justify-center mt-6 px-4">
      <div 
        class="bg-white shadow rounded-2xl p-4 w-full max-w-md text-gray-700 grid grid-cols-2 gap-4 text-center items-stretch"
      >
        <!-- Total Weight Card -->
        <div 
          @click="$router.push('/dashboard')"
          class="card-hover flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform hover:bg-green-50 rounded-xl py-4 h-full border border-transparent hover:border-green-200"
        >
          <div class="flex flex-col items-center">
            <p v-if="user.totalWeight !== null" class="font-bold text-2xl text-green-700 transition-all">
              {{ user.totalWeight }}kg
            </p>
            <div v-else class="h-8 w-20 bg-gray-200 animate-pulse rounded mb-1"></div>
            
            <p class="text-xs text-gray-500 mt-1 uppercase tracking-wide">{{ t('home.total_weight') }}</p>
          </div>
        </div>
        
        <!-- Balance Card -->
        <div 
           @click="$router.push('/withdraw')"
           class="card-hover flex flex-col items-center justify-between cursor-pointer active:scale-95 transition-transform hover:bg-amber-50 rounded-xl py-4 h-full border border-transparent hover:border-amber-200"
        >
           <div class="flex flex-col items-center mb-1">
             <p class="font-bold text-2xl text-green-700 transition-all">{{ user.balance }} pts</p>
             <p class="text-xs text-gray-500 mt-1 uppercase tracking-wide">{{ t('home.balance') }}</p>
           </div>

           <div class="mt-2 bg-amber-50 text-amber-600 text-[10px] px-3 py-1 rounded-full border border-amber-100 flex items-center shadow-sm">
              <span :class="{'animate-pulse': user.pendingEarnings > 0}" class="mr-1 text-xs">●</span> 
              +{{ user.pendingEarnings || 0 }} {{ t('home.pending') }}
           </div>
        </div>
      </div>
    </section>

    <section class="px-4 mt-6">
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center space-x-2">
          <Recycle class="w-5 h-5 text-green-600 animate-pulse" />
          <h3 class="text-lg font-semibold text-green-700">{{ t('home.nearby') }}</h3>
          <span v-if="!isLoading" class="text-sm text-gray-500">({{ rvmList.length }})</span>
        </div>
        
        <!-- Refresh button with animation -->
        <button 
          @click="refreshData" 
          class="p-2 rounded-full bg-white shadow-sm border border-gray-100 hover:bg-green-50 hover:border-green-200 transition-all active:rotate-180"
          :class="{ 'animate-spin': isRefreshing }"
        >
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
        </button>
      </div>

      <div class="flex overflow-x-auto space-x-4 pb-3 scrollbar-hide">
        
        <template v-if="isLoading">
           <RVMCardSkeleton v-for="n in 3" :key="n" class="animate-fade-in" />
        </template>

        <template v-else>
          <TransitionGroup name="card-list" tag="div" class="flex space-x-4">
            <RVMCard
              v-for="(rvm, index) in rvmList"
              :key="rvm.deviceNo"
              :deviceNo="rvm.deviceNo"
              :status="rvm.status"
              :distance="rvm.distance"
              :address="rvm.address"
              :compartments="rvm.compartments"
              :latitude="rvm.latitude"  
              :longitude="rvm.longitude"
              :style="{ animationDelay: `${index * 0.1}s` }"
              class="animate-slide-in"
              @click="goToMachineDetails(rvm.deviceNo)"
            />
          </TransitionGroup>
        </template>

      </div>
    </section>

    <!-- Pull to refresh indicator -->
    <div v-if="isRefreshing" class="fixed top-0 left-0 right-0 bg-green-600 text-white text-center py-1 text-sm z-40">
      <span class="inline-flex items-center gap-2">
        <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
        </svg>
        Refreshing...
      </span>
    </div>

    <Navbar />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Navbar from "../components/NavBar.vue";
import RVMCard from "../components/RVMCard.vue";
import RVMCardSkeleton from "../components/RVMCardSkeleton.vue"; 
import UserGreeting from "../components/UserGreeting.vue";
import { Recycle } from "lucide-vue-next";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";

import { useHomeLogic } from "../composables/useHomeLogic.js";

const { t } = useI18n();
const { user, rvmList: globalRvmList, sliderImages, isLoading, fetchRVMs } = useHomeLogic();
const rvmList = globalRvmList;
const isRefreshing = ref(false);

const router = useRouter();
const goToMachineDetails = (deviceNo) => {
  router.push(`/machine/${deviceNo}`);
};

// Refresh data handler
const refreshData = async () => {
  isRefreshing.value = true;
  await fetchRVMs();
  isRefreshing.value = false;
};
</script>

<style scoped>
/* Staggered card animation */
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-in {
  animation: slideInUp 0.4s ease-out forwards;
  opacity: 0;
}

/* Card list transition */
.card-list-enter-active,
.card-list-leave-active {
  transition: all 0.4s ease;
}

.card-list-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.card-list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.card-list-move {
  transition: transform 0.4s ease;
}

/* Fade in animation */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
</style>
