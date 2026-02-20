<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useWithdrawal } from '../composables/useWithdrawal';
import { ArrowLeft, Wallet, RefreshCw, ChevronRight, CheckCircle, XCircle } from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import BaseModal from '../components/BaseModal.vue';
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const localUser = JSON.parse(localStorage.getItem("autogcmUser") || "{}");
const userPhone = localUser.phone; 
const router = useRouter();

const { 
  loading, maxWithdrawal, withdrawalHistory, lifetimeEarnings, fetchBalance, submitWithdrawal,
  isNineApp, submitWavpayMock
} = useWithdrawal(userPhone);

const wavpayForm = ref({ amount: '', icNumber: '' });

const form = ref({
  amount: '',
  bankName: '', 
  customBank: '',
  accountNumber: '',
  holderName: ''
});

const bankList = [
  "Maybank", "CIMB Bank", "Public Bank", "RHB Bank", "Hong Leong Bank", 
  "AmBank", "UOB Bank", "Bank Rakyat", "OCBC Bank", "HSBC Bank", 
  "Bank Islam", "Affin Bank", "Alliance Bank", "Standard Chartered", 
  "BSN (Bank Simpanan Nasional)", "Bank Muamalat", "Agrobank", 
  "Touch 'n Go eWallet", "DuitNow", "Other"
];

const activeTab = ref('bank'); // 'bank' or 'wavpay'
const isFormDirty = ref(false);
const showHistory = ref(true);

const modal = reactive({
    isOpen: false,
    isError: false,
    title: '',
    message: ''
});

// Confirmation modal state
const confirmModal = reactive({
    isOpen: false,
    isWavpay: false,
    amount: 0,
    bankName: '',
    accountNumber: '',
    holderName: '',
    icNumber: ''
});

// Computed: Is form valid?
const isFormValid = computed(() => {
  if (activeTab.value === 'wavpay') {
    return wavpayForm.value.amount && parseFloat(wavpayForm.value.amount) >= 5;
  }
  return form.value.amount && form.value.bankName && form.value.accountNumber && form.value.holderName;
});

const showConfirmModal = (isWavpay = false) => {
    const amount = isWavpay ? wavpayForm.value.amount : form.value.amount;
    
    if (!amount || amount <= 0) {
        showModal(t('withdraw.error_amount'), t('withdraw.error_amount_msg'), true);
        return false;
    }

    if (!isWavpay) {
        let finalBankName = form.value.bankName;
        if (!finalBankName) {
            showModal(t('withdraw.error_bank'), t('withdraw.error_bank_msg'), true);
            return false;
        }
        if (finalBankName === 'Other') {
            if (!form.value.customBank.trim()) {
                showModal(t('withdraw.error_bank'), t('withdraw.type_bank'), true);
                return false;
            }
            finalBankName = form.value.customBank.trim();
        }
        if (!form.value.accountNumber.trim()) {
            showModal(t('withdraw.error_details'), t('withdraw.error_acc_msg'), true);
            return false;
        }
        if (!form.value.holderName.trim()) {
            showModal(t('withdraw.error_details'), t('withdraw.error_name_msg'), true);
            return false;
        }
        
        confirmModal.bankName = finalBankName;
        confirmModal.accountNumber = form.value.accountNumber;
        confirmModal.holderName = form.value.holderName;
    } else {
        if (!wavpayForm.value.icNumber) {
            showModal("Error", "Please fill in all fields", true);
            return false;
        }
        confirmModal.icNumber = wavpayForm.value.icNumber;
    }
    
    confirmModal.isWavpay = isWavpay;
    confirmModal.amount = amount;
    confirmModal.isOpen = true;
    return true;
};

const showModal = (title, message, isError = false) => {
    modal.title = title;
    modal.message = message;
    modal.isError = isError;
    modal.isOpen = true;
};

onMounted(() => {
  if(userPhone) fetchBalance();
});

const handleSubmit = async () => {
    if (!showConfirmModal(activeTab.value === 'wavpay')) return;
};

const confirmAndSubmit = async () => {
    confirmModal.isOpen = false;
    
    if (confirmModal.isWavpay) {
        const res = await submitWavpayMock(confirmModal.amount, confirmModal.icNumber);
        if (res.success) {
            showModal("Success", res.message);
            wavpayForm.value.amount = '';
        } else {
            showModal("Failed", res.message, true);
        }
    } else {
        const payload = { 
            bankName: confirmModal.bankName, 
            accountNumber: confirmModal.accountNumber, 
            holderName: confirmModal.holderName 
        };
        const result = await submitWithdrawal(confirmModal.amount, payload);
        
        if (result.success) {
            showModal(t('withdraw.success'), t('withdraw.success_msg'));
            form.value.amount = ''; 
        } else {
            showModal("Submission Failed", result.message, true);
        }
    }
};

const formatMyKad = (event) => {
  let val = event.target.value.replace(/\D/g, '');
  if (val.length > 12) val = val.slice(0, 12);
  if (val.length > 6) {
    val = val.slice(0, 6) + '-' + val.slice(6);
  }
  if (val.length > 9) {
    val = val.slice(0, 9) + '-' + val.slice(9);
  }
  wavpayForm.value.icNumber = val;
};

// Refresh balance
const refreshBalance = async () => {
  await fetchBalance();
};
</script>

<template>
  <div class="p-4 max-w-md mx-auto space-y-6 pb-24"> 
    <div class="flex items-center space-x-3 mb-2">
      <button @click="router.back()" class="p-2 rounded-full bg-white text-gray-600 shadow-sm border border-gray-100 hover:bg-gray-50 active:scale-95 transition-all">
        <ArrowLeft :size="20" />
      </button>
      <h1 class="text-xl font-bold text-gray-800">
       {{ isNineApp ? 'Nine App Auto-Credit' : t('withdraw.title') }}
      </h1>
    </div>
    
    <!-- Balance Card with Animation -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
      <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
      <div class="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-white opacity-5 rounded-full"></div>

      <div class="relative z-10">
        <div class="flex items-center justify-between">
          <div class="text-blue-100 text-sm font-medium">{{ t('withdraw.available') }}</div>
          <button @click="refreshBalance" class="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-all active:rotate-180">
            <RefreshCw :size="14" class="text-white" />
          </button>
        </div>
        <div class="text-4xl font-bold mt-1">RM{{ loading ? '...' : maxWithdrawal }} pts</div>
        
        <div class="mt-4 pt-3 border-t border-blue-400/30 flex items-center justify-between text-xs text-blue-100">
            <span>{{ t('withdraw.lifetime') }}: {{ lifetimeEarnings }}</span>
            
            <span v-if="withdrawalHistory.some(w => w.status === 'PENDING')" class="bg-blue-800/40 px-2 py-1 rounded flex items-center animate-pulse">
              <span class="mr-1">🔒</span> RM {{ withdrawalHistory.filter(w => w.status === 'PENDING').reduce((s,x)=>s+Number(x.amount),0).toFixed(2) }} {{ t('withdraw.reserved') }}
            </span>
        </div>
      </div>
    </div>

   <!-- Tab Switcher -->
   <div v-if="isNineApp" class="flex bg-gray-100 rounded-xl p-1">
     <button 
       @click="activeTab = 'wavpay'"
       class="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200"
       :class="activeTab === 'wavpay' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'"
     >
       Nine App
     </button>
     <button 
       @click="activeTab = 'bank'"
       class="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200"
       :class="activeTab === 'bank' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'"
     >
       Bank Transfer
     </button>
   </div>

   <!-- Nine App Form -->
   <div v-if="isNineApp && activeTab === 'wavpay'" class="bg-white rounded-xl p-6 shadow-sm border border-blue-200 animate-fade-in">
    <div class="flex items-center gap-3 mb-6 p-3 bg-blue-50 rounded-lg text-blue-900">
        <Wallet />
        <div class="text-sm font-bold">Linked to Nine App Wallet</div>
    </div>

    <div class="space-y-4">
        <div>
            <label class="text-xs font-bold text-gray-500">Amount (RM)</label>
            <input v-model="wavpayForm.amount" type="number" class="w-full p-3 bg-gray-50 rounded-lg outline-none border-2 border-transparent focus:border-blue-500 transition-all" placeholder="0.00">
            
            <div class="mt-2 flex flex-col gap-1 text-[11px] text-gray-400 pl-1">
               <p>• {{ t('withdraw.limit_min') }}: RM 5.00</p>
               <p>• {{ t('withdraw.limit_max') }}: RM 200.00</p>
               <p>• {{ t('withdraw.limit_daily') }}: RM 300.00</p>
            </div>
        </div>

        <div>
            <label class="text-xs font-bold text-gray-500">IC / Passport Number</label>
            <input 
                :value="wavpayForm.icNumber" 
                @input="formatMyKad"
                type="text" 
                class="w-full p-3 bg-gray-50 rounded-lg outline-none border-2 border-transparent focus:border-blue-500 transition-all" 
                placeholder="e.g. 881010-01-xxxx"
                maxlength="14"
            >
        </div>
        
        <button 
          @click="handleSubmit" 
          :disabled="loading || !wavpayForm.amount"
          class="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex justify-center items-center gap-2"
        >
            <span v-if="loading" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
            <span>{{ loading ? 'Processing...' : 'Review & Confirm' }}</span>
            <ChevronRight v-if="!loading" :size="18" />
        </button>
    </div>
</div>

<div v-else class="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-fade-in">
   <h3 class="font-bold text-gray-900 mb-4">{{ t('withdraw.request_title') }}</h3>
      
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">{{ t('withdraw.amount') }}</label>
          <input 
            v-model="form.amount" 
            type="number" 
            :placeholder="t('withdraw.enter_amount')" 
            class="w-full p-3 bg-gray-50 rounded-lg border-2 border-transparent focus:border-blue-500 transition-all outline-none"
          >
          <div class="mt-2 flex flex-col gap-1 text-[11px] text-gray-400 pl-1">
             <p>• {{ t('withdraw.limit_min') }}: RM 5.00</p>
             <p>• {{ t('withdraw.limit_max') }}: RM 200.00</p>
             <p>• {{ t('withdraw.limit_daily') }}: RM 200.00</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
           <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">{{ t('withdraw.bank_name') }}</label>
              
              <select v-model="form.bankName" class="w-full p-3 bg-gray-50 rounded-lg border-2 border-transparent focus:border-blue-500 outline-none cursor-pointer transition-all">
                <option disabled value="">{{ t('withdraw.select_bank') }}</option>
                <option v-for="bank in bankList" :key="bank" :value="bank">{{ bank }}</option>
              </select>
              
              <div v-if="form.bankName === 'Other'" class="mt-2 animate-slide-down">
                <input v-model="form.customBank" type="text" placeholder="Type your bank name..." 
                   class="w-full p-3 bg-blue-50 text-blue-900 rounded-lg border-2 border-blue-100 focus:border-blue-500 outline-none transition-all">
              </div>
           </div>
           <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">{{ t('withdraw.account_no') }}</label>
              <input v-model="form.accountNumber" type="text" placeholder="1234..." 
                 class="w-full p-3 bg-gray-50 rounded-lg border-2 border-transparent focus:border-blue-500 outline-none transition-all">
           </div>
        </div>
        
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">{{ t('withdraw.holder_name') }}</label>
          <input 
              v-model="form.holderName" 
              type="text" 
              :placeholder="t('withdraw.holder_placeholder')" 
              class="w-full p-3 bg-gray-50 rounded-lg border-2 border-transparent focus:border-blue-500 outline-none transition-all"
          >
        </div>

        <button @click="handleSubmit" :disabled="loading" 
                class="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md disabled:opacity-50 flex justify-center items-center gap-2 active:scale-[0.98]">
           <span v-if="loading" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
           <span>{{ loading ? t('withdraw.processing') : 'Review & Confirm' }}</span>
           <ChevronRight v-if="!loading" :size="18" />
        </button>
      </div>
    </div>

    <!-- History Section -->
    <div class="space-y-3">
      <div class="flex items-center justify-between px-1">
        <h3 class="font-bold text-gray-900">{{ t('withdraw.history') }}</h3>
        <button 
          @click="showHistory = !showHistory"
          class="text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors"
        >
          {{ showHistory ? 'Hide' : 'Show' }}
        </button>
      </div>
      
      <Transition name="slide-fade">
        <div v-if="showHistory">
          <div v-if="withdrawalHistory.length === 0" class="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-xl">
            {{ t('withdraw.no_history') }}
          </div>
          <div v-else class="space-y-3">
            <div v-for="(item, index) in withdrawalHistory" :key="item.created_at" 
                 class="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center transition-all duration-200 hover:shadow-md hover:border-gray-200 animate-slide-in"
                 :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div>
                  <div class="font-bold text-gray-900">RM {{ Number(item.amount).toFixed(2) }}</div>
                  <div class="text-xs text-gray-400">
                      {{ new Date(item.created_at).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' }) }}
                      <span class="mx-1">•</span> {{ item.bank_name }}
                  </div>
              </div>
              <div class="flex items-center gap-2">
                <span :class="`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1 ${
                   item.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                   item.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 
                   'bg-amber-100 text-amber-700'
                }`">
                  <CheckCircle v-if="item.status === 'APPROVED'" :size="12" />
                  <XCircle v-if="item.status === 'REJECTED'" :size="12" />
                  {{ item.status === 'EXTERNAL_SYNC' ? 'MIGRATED' : item.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <BaseModal :isOpen="modal.isOpen" @close="modal.isOpen = false">
      <div class="text-center p-2">
        <div class="mb-4 mx-auto flex items-center justify-center w-14 h-14 rounded-full" 
             :class="modal.isError ? 'bg-red-100 text-red-500' : 'bg-green-100 text-green-500'">
           <span v-if="modal.isError" class="text-3xl font-bold">!</span>
           <CheckCircle v-else :size="28" />
        </div>
        
        <h3 class="text-xl font-bold text-gray-800 mb-2">{{ modal.title }}</h3>
        <p class="text-gray-500 mb-6 text-sm leading-relaxed">{{ modal.message }}</p>
        
        <button @click="modal.isOpen = false" 
                class="w-full py-3 rounded-xl font-bold transition-all text-white shadow-md active:scale-95 transform"
          :class="modal.isError ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'">
          {{ t('withdraw.modal_ok') }}
        </button>
      </div>
    </BaseModal>

    <!-- Confirmation Modal -->
    <BaseModal :isOpen="confirmModal.isOpen" @close="confirmModal.isOpen = false">
      <div class="text-center p-2">
        <div class="mb-4 mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 text-amber-500">
           <span class="text-3xl font-bold">?</span>
        </div>
        
        <h3 class="text-xl font-bold text-gray-800 mb-2">{{ t('withdraw.confirm_title') || 'Confirm Withdrawal' }}</h3>
        
        <div class="text-left bg-gray-50 rounded-lg p-4 mb-4 animate-fade-in">
            <div class="flex justify-between items-center mb-2">
                <span class="text-gray-500 text-sm">{{ t('withdraw.amount') || 'Amount' }}</span>
                <span class="font-bold text-gray-800">RM {{ Number(confirmModal.amount).toFixed(2) }}</span>
            </div>
            
            <template v-if="confirmModal.isWavpay">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-gray-500 text-sm">IC Number</span>
                    <span class="font-medium text-gray-800">{{ confirmModal.icNumber }}</span>
                </div>
            </template>
            <template v-else>
                <div class="flex justify-between items-center mb-2">
                    <span class="text-gray-500 text-sm">{{ t('withdraw.bank_name') || 'Bank' }}</span>
                    <span class="font-medium text-gray-800">{{ confirmModal.bankName }}</span>
                </div>
                <div class="flex justify-between items-center mb-2">
                    <span class="text-gray-500 text-sm">{{ t('withdraw.account_no') || 'Account' }}</span>
                    <span class="font-medium text-gray-800">{{ confirmModal.accountNumber }}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 text-sm">{{ t('withdraw.holder_name') || 'Holder' }}</span>
                    <span class="font-medium text-gray-800">{{ confirmModal.holderName }}</span>
                </div>
            </template>
        </div>
        
        <p class="text-gray-500 mb-4 text-sm">{{ t('withdraw.confirm_msg') || 'Please confirm your withdrawal details are correct before proceeding.' }}</p>
        
        <div class="flex gap-3">
            <button @click="confirmModal.isOpen = false" 
                    class="flex-1 py-3 rounded-xl font-bold transition-all bg-gray-100 text-gray-600 hover:bg-gray-200 active:scale-95">
                {{ t('withdraw.cancel') || 'Cancel' }}
            </button>
            <button @click="confirmAndSubmit" :disabled="loading"
                    class="flex-1 py-3 rounded-xl font-bold transition-all bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 active:scale-95">
                {{ loading ? (t('withdraw.processing') || 'Processing...') : (t('withdraw.confirm') || 'Confirm') }}
            </button>
        </div>
      </div>
    </BaseModal>

  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-in {
  animation: slideIn 0.4s ease-out forwards;
  opacity: 0;
}

@keyframes slideIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}

.animate-slide-down {
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
