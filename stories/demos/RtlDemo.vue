<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Bell,
  BookOpen,
  FileText,
  Home,
  LayoutGrid,
  Settings,
  Users,
  Wallet,
} from 'lucide-vue-next'
import {
  SgAmbientLight,
  SgAppFrame,
  SgBrand,
  SgFact,
  SgNavRail,
  SgSpaceButton,
  SgStepper,
  SgSurface,
  type NavGroup,
  type StepperItem,
} from '@unas-ui/core'

const props = withDefaults(defineProps<{ collapsed?: boolean }>(), { collapsed: false })

const navOpen = ref(false)
const active = ref('overview')

const navGroups: NavGroup[] = [
  {
    id: 'workspace',
    items: [{ id: 'overview', label: 'نظرة عامة', icon: Home, href: '#overview' }],
  },
  {
    id: 'modules',
    label: 'مساحة العمل',
    items: [
      { id: 'projects', label: 'المشاريع', icon: LayoutGrid, count: 2, href: '#projects' },
      { id: 'documents', label: 'المستندات', icon: FileText, count: 3, href: '#documents' },
      { id: 'finance', label: 'المالية', icon: Wallet, locked: true, href: '#finance' },
      { id: 'team', label: 'الفريق', icon: Users, total: 8, href: '#team' },
    ],
  },
  {
    id: 'secondary',
    label: 'المزيد',
    items: [
      { id: 'activity', label: 'النشاط', icon: Bell, href: '#activity' },
      { id: 'settings', label: 'الإعدادات', icon: Settings, small: true, href: '#settings' },
      { id: 'guides', label: 'الأدلة', icon: BookOpen, small: true, href: '#guides' },
    ],
  },
]

const spaces = [
  { id: 'studio', name: 'مساحة الاستوديو', initials: 'س.ا', detail: 'المالك · ٤ أعضاء' },
  { id: 'atelier', name: 'الورشة', initials: 'و', detail: 'عضو · عضوان' },
]

const steps: StepperItem[] = [
  { id: 'account', label: 'الحساب', description: 'إنشاء بيانات الدخول إلى مساحة العمل' },
  { id: 'profile', label: 'الملف الشخصي', description: 'الاسم والصورة والتفضيلات' },
  { id: 'billing', label: 'الفوترة', description: 'الخطة وطريقة الدفع' },
  { id: 'review', label: 'المراجعة', description: 'تأكيد التفاصيل' },
]

const step = ref('profile')
const spaceId = ref(spaces[0]!.id)
const currentSpace = computed(
  () => spaces.find((space) => space.id === spaceId.value) ?? spaces[0]!,
)

const activeLabel = computed(() => {
  for (const group of navGroups) {
    const item = group.items.find((entry) => entry.id === active.value)
    if (item) return item.label
  }
  return 'نظرة عامة'
})
</script>

<template>
  <div dir="rtl" lang="ar" class="rtl-demo" :data-collapsed="props.collapsed || undefined">
    <SgAmbientLight ambiance="dore" />
    <SgAppFrame
      v-model:nav-open="navOpen"
      content-id="rtl-content"
      nav-label="التنقل الرئيسي"
      toggle-label="فتح قائمة التنقل"
    >
      <template #nav="{ close }">
        <SgNavRail
          v-model="active"
          :groups="navGroups"
          :collapsed="props.collapsed"
          brand-label="مساحة العمل"
          label="التنقل الرئيسي"
          @select="close"
          @close="close"
        >
          <template #before>
            <SgSpaceButton
              :name="currentSpace.name"
              :initials="currentSpace.initials"
              :detail="currentSpace.detail"
              :expanded="false"
            />
          </template>
          <template #footer>
            <p class="rtl-foot sg-meta">Unas UI · مثال من اليمين إلى اليسار</p>
          </template>
        </SgNavRail>
      </template>
      <template #bar>
        <SgBrand label="مساحة العمل" />
        <span class="sg-meta">اتجاه من اليمين إلى اليسار</span>
      </template>

      <div class="rtl-content">
        <header class="rtl-head">
          <p class="sg-eyebrow">مثال الاتجاه</p>
          <h1 class="sg-title">{{ activeLabel }}</h1>
          <p class="sg-lead">
            واجهة كاملة تعمل باتجاه من اليمين إلى اليسار: الشريط الجانبي مثبّت على الحافة اليمنى،
            وفي العرض الضيق تُفتح القائمة كدرج منزلق من اليمين. صغّر عرض النافذة إلى أقل من 1000
            بكسل لتجربة الدرج، أو اختر قائمة مصغّرة لعرض شريط الأيقونات.
          </p>
        </header>

        <div class="rtl-grid">
          <SgSurface material="solid" class="rtl-card rtl-card--wide">
            <h2 class="sg-heading">مراحل الإعداد</h2>
            <p class="sg-meta">محاذاة الخطوات والموصلات تتبع بداية السطر المنطقية.</p>
            <SgStepper v-model="step" :items="steps" clickable aria-label="مراحل الإعداد" />
          </SgSurface>

          <SgSurface material="solid" class="rtl-card">
            <h2 class="sg-heading">مساحة العمل</h2>
            <p class="sg-meta">زر اختيار المساحة بمحاذاة بداية السطر.</p>
            <SgSpaceButton
              :name="currentSpace.name"
              :initials="currentSpace.initials"
              :detail="currentSpace.detail"
              :expanded="false"
            />
          </SgSurface>

          <SgSurface material="solid" class="rtl-card">
            <h2 class="sg-heading">قيم مع الحالة</h2>
            <p class="sg-meta">المسافات حول ≈ والنقطة تتبع الاتجاه المنطقي.</p>
            <div class="rtl-facts">
              <SgFact value="45" unit="ألف €" status="hypothesis" source="نموذج التوقع" size="l" />
              <SgFact value="5900" unit="kWh" status="toverify" source="إدخال يدوي" />
              <SgFact value="21.4" unit="°C" status="verified" source="الحساس أ" />
            </div>
          </SgSurface>
        </div>
      </div>
    </SgAppFrame>
  </div>
</template>

<style scoped>
.rtl-demo {
  min-width: 0;
}

.rtl-content {
  display: flex;
  flex-direction: column;
  gap: var(--s5);
  padding-block: var(--s2) calc(var(--s6) + var(--s2));
  padding-inline: 0;
}

.rtl-head {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.rtl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr));
  gap: var(--s4);
}

.rtl-card {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  min-width: 0;
  padding: var(--s5);
  border-radius: var(--r-l);
}

.rtl-card--wide {
  grid-column: 1 / -1;
}

.rtl-facts {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--s3) var(--s5);
}

.rtl-foot {
  padding-inline: var(--s3);
}
</style>
