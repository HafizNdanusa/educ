<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
    <!-- Top Navigation Bar (Strict 3-Zone Contract) -->
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <!-- Zone 1: Single Wordmark -->
        <a href="#" @click.prevent="showCart = false; showContact = false" class="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
            E
          </div>
          <span>EduClub Activities</span>
        </a>

        <!-- Zone 2: Navigation Links -->
        <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button 
            @click="showCart = false; showContact = false" 
            :class="!showCart && !showContact ? 'text-slate-950 font-semibold' : 'text-slate-600 hover:text-slate-950'"
            class="transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            All Activities
          </button>
          <a 
            href="#parent-reviews" 
            @click="showCart = false; showContact = false"
            class="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            Parent Reviews
          </a>
          <button 
            @click="showContact = true; showCart = false" 
            :class="showContact ? 'text-slate-950 font-semibold' : 'text-slate-600 hover:text-slate-950'"
            class="transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        <!-- Zone 3: 1 Primary Action (Cart Button) -->
        <div class="flex items-center gap-3 shrink-0">
          <button
            @click="toggleCart"
            :disabled="cart.length === 0 && !showCart"
            :class="[
              showCart 
                ? 'bg-slate-900 text-white ring-2 ring-slate-900 ring-offset-2' 
                : cart.length > 0 
                  ? 'bg-slate-900 text-white hover:bg-slate-800' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed',
              'px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 flex items-center gap-2.5 whitespace-nowrap shrink-0 shadow-sm cursor-pointer'
            ]"
            title="Shopping Cart"
          >
            <ShoppingBag class="w-4 h-4" />
            <span>{{ showCart ? 'View Lessons' : 'Cart' }}</span>
            <span 
              v-if="cartTotalQuantity > 0"
              class="ml-0.5 px-2 py-0.5 text-xs font-semibold bg-indigo-600 text-white rounded-full tabular-nums"
            >
              {{ cartTotalQuantity }}
            </span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="flex-1">
      <!-- VIEW 1: Contact Me View -->
      <div v-if="showContact" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <!-- Breadcrumb / Back button -->
        <div class="mb-6">
          <button
            @click="showContact = false"
            class="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>&larr; Back to Activities Catalog</span>
          </button>
        </div>

        <!-- Section Header -->
        <div class="max-w-3xl mb-8">
          <div class="inline-flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
            <span>EduClub Coordination Desk</span>
            <span aria-hidden="true">&bull;</span>
            <span>Parent & Enrolment Support</span>
          </div>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Contact Me & EduClub Team
          </h1>
          <p class="text-sm sm:text-base text-slate-600 mt-2 text-pretty">
            Have questions regarding upcoming cohorts, tutor qualifications, sibling bursaries, or special accommodations? Submit an inquiry below and our coordinator will respond within 24 hours.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left Column: Contact Form -->
          <div class="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 class="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <MessageSquare class="w-5 h-5 text-indigo-600" />
                <span>Send a Direct Message</span>
              </h2>
              <p class="text-xs text-slate-500 mt-0.5">
                All messages are recorded directly into our MongoDB registry for tracking.
              </p>
            </div>

            <!-- Success State Banner -->
            <div 
              v-if="contactSuccess" 
              class="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 animate-in fade-in"
            >
              <div class="flex items-start gap-3 text-emerald-800">
                <CheckCircle2 class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 class="text-sm font-bold">Message Sent Successfully!</h3>
                  <p class="text-xs text-emerald-700 mt-1 leading-relaxed">
                    {{ contactSuccess.message }}
                  </p>
                  <p class="text-xs font-mono text-emerald-800 mt-2">
                    Inquiry Reference: <span class="font-bold">{{ contactSuccess.inquiryId }}</span>
                  </p>
                </div>
              </div>
              <button
                @click="contactSuccess = null"
                class="px-4 py-2 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>

            <!-- Contact Form -->
            <form v-else @submit.prevent="submitContact" class="space-y-4">
              <!-- Name Field -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">
                  Your Full Name <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="contactForm.name"
                    @input="touchContactField('name')"
                    type="text"
                    placeholder="e.g. John Doe"
                    class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                    :class="[
                      isContactNameValid 
                        ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                        : contactTouched.name && contactForm.name 
                          ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                    ]"
                  />
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <CheckCircle2 v-if="isContactNameValid" class="w-4 h-4 text-emerald-500" />
                    <AlertCircle v-else-if="contactTouched.name && contactForm.name" class="w-4 h-4 text-rose-500" />
                  </div>
                </div>
                <p v-if="contactTouched.name && !isContactNameValid" class="text-[11px] text-rose-600 mt-1">
                  Name must contain letters and spaces only.
                </p>
              </div>

              <!-- Email Field -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span class="text-rose-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="contactForm.email"
                    @input="touchContactField('email')"
                    type="email"
                    placeholder="e.g. john.doe@example.com"
                    class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                    :class="[
                      isContactEmailValid 
                        ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                        : contactTouched.email && contactForm.email 
                          ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                    ]"
                  />
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <CheckCircle2 v-if="isContactEmailValid" class="w-4 h-4 text-emerald-500" />
                    <AlertCircle v-else-if="contactTouched.email && contactForm.email" class="w-4 h-4 text-rose-500" />
                  </div>
                </div>
                <p v-if="contactTouched.email && !isContactEmailValid" class="text-[11px] text-rose-600 mt-1">
                  Please provide a valid email format.
                </p>
              </div>

              <!-- Phone Field (Optional) -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone Number <span class="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div class="relative">
                  <input
                    v-model="contactForm.phone"
                    @input="touchContactField('phone')"
                    type="tel"
                    placeholder="e.g. 07911123456"
                    class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                    :class="[
                      isContactPhoneValid && contactForm.phone
                        ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                        : contactTouched.phone && !isContactPhoneValid 
                          ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                          : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                    ]"
                  />
                  <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <CheckCircle2 v-if="isContactPhoneValid && contactForm.phone" class="w-4 h-4 text-emerald-500" />
                    <AlertCircle v-else-if="contactTouched.phone && !isContactPhoneValid" class="w-4 h-4 text-rose-500" />
                  </div>
                </div>
                <p v-if="contactTouched.phone && !isContactPhoneValid" class="text-[11px] text-rose-600 mt-1">
                  Phone number must contain digits only with minimum 8 digits.
                </p>
              </div>

              <!-- Topic Dropdown -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">
                  Inquiry Topic
                </label>
                <select
                  v-model="contactForm.subject"
                  class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 transition-colors"
                >
                  <option value="Enrolment Assistance">Enrolment & Session Booking</option>
                  <option value="Cohort Schedule & Location">Cohort Schedule & London Locations</option>
                  <option value="Borough & School Partnerships">Borough & School Partnerships</option>
                  <option value="Sibling Bursaries & Discounts">Sibling Bursaries & Discounts</option>
                  <option value="Special Accommodations">Special Educational Needs Accommodations</option>
                  <option value="Tutor Safeguarding & DBS">Tutor Qualifications & DBS Checks</option>
                  <option value="General Question">General Inquiry</option>
                </select>
              </div>

              <!-- Message Textarea -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block text-xs font-semibold text-slate-700">
                    Your Message <span class="text-rose-500">*</span>
                  </label>
                  <span class="text-[11px] text-slate-400 tabular-nums">
                    {{ contactForm.message.trim().length }} / 10 min chars
                  </span>
                </div>
                <textarea
                  v-model="contactForm.message"
                  @input="touchContactField('message')"
                  rows="4"
                  placeholder="How can we assist you with our after-school activities? Include any details regarding the student's age or specific cohort."
                  class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                  :class="[
                    isContactMessageValid 
                      ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                      : contactTouched.message && contactForm.message 
                        ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                        : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                  ]"
                ></textarea>
                <p v-if="contactTouched.message && !isContactMessageValid" class="text-[11px] text-rose-600 mt-1">
                  Message must be at least 10 characters long.
                </p>
              </div>

              <!-- Error Banner -->
              <div v-if="contactError" class="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle class="w-4 h-4 shrink-0 text-rose-500" />
                <span>{{ contactError }}</span>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="!canSubmitContact || contactSending"
                :class="[
                  canSubmitContact && !contactSending
                    ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200',
                  'w-full py-3 px-4 text-sm font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-2'
                ]"
              >
                <Send v-if="canSubmitContact && !contactSending" class="w-4 h-4" />
                <div v-if="contactSending" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{{ contactSending ? 'Sending Message to MongoDB...' : 'Send Message' }}</span>
              </button>
            </form>
          </div>

          <!-- Right Column: Direct Contact & Office Details -->
          <div class="lg:col-span-5 space-y-6">
            <!-- Coordinator Card -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
              <div>
                <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600">Direct Contact</span>
                <h3 class="text-base font-bold text-slate-900 mt-0.5">EduClub Coordinator Desk</h3>
                <p class="text-xs text-slate-500 mt-1">
                  Reach out directly via email or telephone during office hours.
                </p>
              </div>

              <div class="space-y-3.5 text-xs text-slate-600">
                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    <Mail class="w-4 h-4" />
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 block">Enrolment Email</span>
                    <a href="mailto:enrolments@educlub.ac.uk" class="text-indigo-600 hover:underline">
                      enrolments@educlub.ac.uk
                    </a>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    <Phone class="w-4 h-4" />
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 block">Helpline & Enquiries</span>
                    <span class="font-mono text-slate-700">+44 (0) 20 7946 0921</span>
                    <span class="text-[11px] text-slate-400 block">Mon&ndash;Fri, 08:30 &ndash; 18:30 GMT</span>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                    <MapPin class="w-4 h-4" />
                  </div>
                  <div>
                    <span class="font-semibold text-slate-900 block">Hendon Learning Hub</span>
                    <span class="text-slate-600">The Burroughs, Hendon, London NW4 4BQ</span>
                    <span class="text-[11px] text-slate-400 block">Middlesex Campus Facility</span>
                  </div>
                </div>
              </div>

              <!-- Trust & Safeguarding -->
              <div class="p-3.5 bg-slate-50 rounded-lg border border-slate-100 space-y-2 text-xs">
                <div class="flex items-center gap-1.5 font-semibold text-slate-800">
                  <ShieldCheck class="w-4 h-4 text-emerald-600" />
                  <span>Safeguarding & Quality Pledge</span>
                </div>
                <p class="text-[11px] text-slate-500 leading-relaxed">
                  Every activity tutor has enhanced DBS clearance and paediatric first aid training. Small cohorts guarantee focused mentorship.
                </p>
              </div>
            </div>

            <!-- Quick FAQ Card -->
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Frequently Asked Questions
              </h3>

              <div class="space-y-3 text-xs">
                <div>
                  <h4 class="font-semibold text-slate-800">Can I transfer sessions between boroughs?</h4>
                  <p class="text-slate-500 mt-0.5 leading-relaxed">
                    Yes, session transfers can be arranged with 48 hours notice prior to the cohort start date, subject to space availability.
                  </p>
                </div>

                <div class="border-t border-slate-100 pt-3">
                  <h4 class="font-semibold text-slate-800">Are equipment and materials included?</h4>
                  <p class="text-slate-500 mt-0.5 leading-relaxed">
                    All robotics kits, art canvases, chess clocks, and science apparatus are fully provided at the club premises.
                  </p>
                </div>

                <div class="border-t border-slate-100 pt-3">
                  <h4 class="font-semibold text-slate-800">What is the cohort size limit?</h4>
                  <p class="text-slate-500 mt-0.5 leading-relaxed">
                    Every class has a strict cap of 5 students to ensure individual instructor attention.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- VIEW 2: Lessons List View -->
      <div v-else-if="!showCart" class="pb-24">
        <!-- Hero Section -->
        <section class="bg-white border-b border-slate-200">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div class="lg:col-span-7 space-y-4">
                <div class="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>Accredited After-School Enrichment</span>
                  <span aria-hidden="true">&bull;</span>
                  <span>London Boroughs</span>
                  <span aria-hidden="true">&bull;</span>
                  <span>Ages 6&ndash;16</span>
                </div>
                <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 text-balance leading-tight">
                  Inspiring after-school classes for curious young minds.
                </h1>
                <p class="text-base sm:text-lg text-slate-600 max-w-2xl text-pretty">
                  Explore instructor-led clubs in STEM, arts, athletics, and music across Hendon, Camden, Westminster, and Greater London. Real-time availability and instant reservations.
                </p>

                <!-- Search & Filter Bar Quick-Launch -->
                <div class="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-xl">
                  <div class="relative flex-1">
                    <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      v-model="searchQuery"
                      @input="handleSearchInput"
                      type="text"
                      placeholder="Search subject or location (e.g., Math, Hendon)..."
                      class="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all placeholder:text-slate-400"
                    />
                    <button 
                      v-if="searchQuery"
                      @click="clearSearchQuery"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X class="w-4 h-4" />
                    </button>
                  </div>
                  <button 
                    @click="scrollToActivities" 
                    class="px-5 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap text-center shadow-sm"
                  >
                    Explore Lessons
                  </button>
                </div>

                <div class="pt-3 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-500">
                  <div class="flex items-center gap-1.5">
                    <ShieldCheck class="w-4 h-4 text-indigo-600" />
                    <span>DBS Certified Instructors</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <Clock class="w-4 h-4 text-indigo-600" />
                    <span>5 Spaces Per Cohort</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <Star class="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span>4.9/5 Parent Satisfaction</span>
                  </div>
                </div>
              </div>

              <!-- Hero Visual Spotlight -->
              <div class="lg:col-span-5 relative">
                <div class="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100 aspect-4/3">
                  <img
                    :src="`${API_BASE}/images/robotics.jpg`"
                    alt="Students in robotics workshop"
                    referrerPolicy="no-referrer"
                    class="w-full h-full object-cover"
                    @error="handleImageError"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-6 text-white">
                    <span class="text-xs uppercase tracking-wider font-semibold text-indigo-300">Featured Activity</span>
                    <h3 class="text-xl font-bold mt-0.5">Robotics & Autonomous STEM</h3>
                    <p class="text-xs text-slate-200 mt-1 line-clamp-2">
                      Camden Campus &bull; Hands-on programming and mechanical prototyping.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Coursework Toolbar: Sorting, Filtering, and Search -->
        <section id="activities-section" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <!-- Location Filter Tabs -->
              <div class="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1 shrink-0">Borough:</span>
                <button
                  v-for="loc in locationFilters"
                  :key="loc"
                  @click="selectedLocation = loc; filterLessons()"
                  :class="[
                    selectedLocation === loc
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80',
                    'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0'
                  ]"
                >
                  {{ loc }}
                </button>
              </div>

              <!-- Live Active Counts -->
              <div class="text-xs text-slate-500 whitespace-nowrap">
                Showing <strong class="text-slate-900 tabular-nums">{{ filteredAndSortedLessons.length }}</strong> of {{ lessons.length }} activities
              </div>
            </div>

            <div class="border-t border-slate-100 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <!-- Sorting Controls (CST3145 Coursework Requirement) -->
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2 text-xs text-slate-600">
                  <SlidersHorizontal class="w-4 h-4 text-slate-400" />
                  <span class="font-medium">Sort by:</span>
                </div>

                <!-- Sort Attribute Buttons -->
                <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    v-for="attr in sortAttributes"
                    :key="attr.key"
                    @click="sortKey = attr.key"
                    :class="[
                      sortKey === attr.key 
                        ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                        : 'text-slate-600 hover:text-slate-900',
                      'px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap'
                    ]"
                  >
                    {{ attr.label }}
                  </button>
                </div>

                <!-- Sort Order Toggle (Ascending / Descending) -->
                <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    @click="sortOrder = 'asc'"
                    :class="[
                      sortOrder === 'asc' 
                        ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                        : 'text-slate-600 hover:text-slate-900',
                      'px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1 whitespace-nowrap'
                    ]"
                    title="Ascending order"
                  >
                    <ArrowUp class="w-3.5 h-3.5" />
                    <span>Ascending</span>
                  </button>
                  <button
                    @click="sortOrder = 'desc'"
                    :class="[
                      sortOrder === 'desc' 
                        ? 'bg-white text-slate-900 shadow-xs font-semibold' 
                        : 'text-slate-600 hover:text-slate-900',
                      'px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1 whitespace-nowrap'
                    ]"
                    title="Descending order"
                  >
                    <ArrowDown class="w-3.5 h-3.5" />
                    <span>Descending</span>
                  </button>
                </div>
              </div>

              <!-- Quick Status Feedback & Search Query Clear -->
              <div v-if="searchQuery" class="flex items-center gap-2 text-xs text-slate-600">
                <span>Filter: &ldquo;<strong>{{ searchQuery }}</strong>&rdquo;</span>
                <button 
                  @click="clearSearchQuery"
                  class="text-indigo-600 hover:text-indigo-800 underline font-medium"
                >
                  Clear search
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Lessons Cards Grid (CST3145 Requirement) -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <!-- Loading State -->
          <div v-if="loading" class="text-center py-20">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-slate-900 border-t-transparent"></div>
            <p class="mt-3 text-sm text-slate-500">Connecting to Express REST API & MongoDB...</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="filteredAndSortedLessons.length === 0" class="text-center py-16 bg-white rounded-xl border border-slate-200 p-8">
            <BookOpen class="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 class="text-base font-semibold text-slate-900">
              {{ searchQuery.trim() ? 'No lessons found' : 'No matching activities found' }}
            </h3>
            <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              We couldn't find any lessons matching &ldquo;{{ searchQuery }}&rdquo; in {{ selectedLocation }}. Try searching for Math, Robotics, or London.
            </p>
            <button
              @click="clearSearchQuery(); selectedLocation = 'All'; filterLessons()"
              class="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>

          <!-- Grid of Activities -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article
              v-for="lesson in filteredAndSortedLessons"
              :key="lesson._id"
              class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
            >
              <div>
                <!-- Image Slot with Fallback -->
                <div class="relative aspect-4/3 bg-slate-100 overflow-hidden">
                  <img
                    :src="`${API_BASE}${lesson.image}`"
                    :alt="lesson.subject"
                    referrerPolicy="no-referrer"
                    class="w-full h-full object-cover transition-transform duration-300 hover:scale-102"
                    @error="handleImageError"
                  />
                  <!-- Spaces Status Overlay -->
                  <div class="absolute top-3 right-3">
                    <span 
                      v-if="lesson.spaces > 1"
                      class="px-2.5 py-1 text-xs font-semibold bg-white/95 backdrop-blur-xs text-slate-800 rounded-md shadow-xs tabular-nums"
                    >
                      {{ lesson.spaces }} spaces available
                    </span>
                    <span 
                      v-else-if="lesson.spaces === 1"
                      class="px-2.5 py-1 text-xs font-semibold bg-amber-500 text-white rounded-md shadow-xs tabular-nums"
                    >
                      Only 1 space left!
                    </span>
                    <span 
                      v-else
                      class="px-2.5 py-1 text-xs font-semibold bg-rose-600 text-white rounded-md shadow-xs"
                    >
                      Sold Out
                    </span>
                  </div>

                  <!-- Category Tag -->
                  <div class="absolute bottom-3 left-3">
                    <span class="px-2.5 py-1 text-[11px] font-medium bg-slate-950/75 backdrop-blur-xs text-white rounded-md">
                      {{ lesson.category }}
                    </span>
                  </div>
                </div>

                <!-- Card Content -->
                <div class="p-5 space-y-3">
                  <!-- Title and Location -->
                  <div>
                    <div class="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                      <MapPin class="w-3.5 h-3.5 text-slate-400" />
                      <span class="font-medium text-slate-700">{{ lesson.location }}</span>
                      <span aria-hidden="true">&bull;</span>
                      <span>{{ lesson.dayTime }}</span>
                    </div>
                    <h3 class="text-base font-bold text-slate-900 tracking-tight leading-snug">
                      {{ lesson.subject }}
                    </h3>
                  </div>

                  <!-- Description -->
                  <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {{ lesson.description }}
                  </p>

                  <!-- Rating & Proof -->
                  <div class="flex items-center gap-2 text-xs text-slate-500">
                    <div class="flex items-center text-amber-500">
                      <Star class="w-3.5 h-3.5 fill-amber-500" />
                      <span class="ml-1 font-semibold text-slate-900 tabular-nums">{{ (lesson.rating || 4.8).toFixed(1) }}</span>
                    </div>
                    <span aria-hidden="true">&bull;</span>
                    <span>{{ lesson.reviewsCount || 20 }} parent reviews</span>
                  </div>
                </div>
              </div>

              <!-- Card Footer with Price and Action -->
              <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-2">
                <div>
                  <span class="text-[11px] text-slate-500 block">Tuition per session</span>
                  <span class="text-lg font-bold text-slate-900 tabular-nums">&pound;{{ lesson.price }}</span>
                </div>

                <!-- Add to Cart Button (Disabled when spaces === 0) -->
                <button
                  @click="addToCart(lesson)"
                  :disabled="lesson.spaces <= 0"
                  :class="[
                    lesson.spaces > 0
                      ? 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer shadow-xs active:scale-98'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200',
                    'px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap'
                  ]"
                >
                  <ShoppingBag class="w-3.5 h-3.5" />
                  <span>{{ lesson.spaces > 0 ? 'Add to Cart' : 'Full / No Spaces' }}</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        <!-- Parent Reviews Section -->
        <section id="parent-reviews" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div class="border-t border-slate-200 pt-12">
            <div class="max-w-2xl mb-8">
              <span class="text-xs font-semibold uppercase tracking-wider text-indigo-600">Parent Testimonials</span>
              <h2 class="text-2xl font-bold tracking-tight text-slate-900 mt-1">
                Loved by parents across London
              </h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div class="flex items-center text-amber-500">
                  <Star v-for="i in 5" :key="i" class="w-4 h-4 fill-amber-500" />
                </div>
                <p class="text-xs text-slate-600 leading-relaxed italic">
                  &ldquo;The Robotics class in Camden transformed my daughter's confidence with electronics. The 5-student cap made a huge difference.&rdquo;
                </p>
                <div class="text-xs">
                  <div class="font-semibold text-slate-900">Dr. Sarah Jenkins</div>
                  <div class="text-slate-500">Parent &bull; Camden Borough</div>
                </div>
              </div>

              <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div class="flex items-center text-amber-500">
                  <Star v-for="i in 5" :key="i" class="w-4 h-4 fill-amber-500" />
                </div>
                <p class="text-xs text-slate-600 leading-relaxed italic">
                  &ldquo;Booking was straightforward and immediate. My son loved the Chess Strategy sessions in Westminster and won his first school match.&rdquo;
                </p>
                <div class="text-xs">
                  <div class="font-semibold text-slate-900">Marcus Thorne</div>
                  <div class="text-slate-500">Parent &bull; Westminster</div>
                </div>
              </div>

              <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div class="flex items-center text-amber-500">
                  <Star v-for="i in 5" :key="i" class="w-4 h-4 fill-amber-500" />
                </div>
                <p class="text-xs text-slate-600 leading-relaxed italic">
                  &ldquo;Excellent science lab instructors with authentic gear. Great communication from the club coordinator.&rdquo;
                </p>
                <div class="text-xs">
                  <div class="font-semibold text-slate-900">Elena Rostova</div>
                  <div class="text-slate-500">Parent &bull; Greenwich</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- VIEW 2: Shopping Cart & Checkout View (CST3145 Requirement) -->
      <div v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <!-- Breadcrumb / Back button -->
        <div class="mb-6">
          <button
            @click="showCart = false"
            class="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>&larr; Back to Activities Catalog</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left Column: Cart Items -->
          <div class="lg:col-span-7 space-y-6">
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <div class="flex items-center justify-between pb-4 border-b border-slate-100">
                <h2 class="text-xl font-bold tracking-tight text-slate-900">
                  Your Enrolment Cart
                </h2>
                <span class="text-xs text-slate-500 font-medium">
                  {{ cartTotalQuantity }} {{ cartTotalQuantity === 1 ? 'session' : 'sessions' }} selected
                </span>
              </div>

              <!-- Cart Empty State -->
              <div v-if="cart.length === 0" class="py-12 text-center space-y-3">
                <ShoppingBag class="w-10 h-10 text-slate-300 mx-auto" />
                <h3 class="text-sm font-semibold text-slate-900">Your cart is currently empty</h3>
                <p class="text-xs text-slate-500 max-w-sm mx-auto">
                  Select activities from our catalog to reserve spaces for your child.
                </p>
                <button
                  @click="showCart = false"
                  class="mt-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Browse Available Lessons
                </button>
              </div>

              <!-- Itemized Cart List -->
              <div v-else class="divide-y divide-slate-100">
                <div
                  v-for="item in cart"
                  :key="item.lesson._id"
                  class="py-4 flex items-center justify-between gap-4"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <img
                      :src="`${API_BASE}${item.lesson.image}`"
                      :alt="item.lesson.subject"
                      referrerPolicy="no-referrer"
                      class="w-14 h-14 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-200"
                      @error="handleImageError"
                    />
                    <div class="min-w-0">
                      <h4 class="text-sm font-bold text-slate-900 truncate">
                        {{ item.lesson.subject }}
                      </h4>
                      <div class="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{{ item.lesson.location }}</span>
                        <span aria-hidden="true">&bull;</span>
                        <span class="tabular-nums">&pound;{{ item.lesson.price }} / session</span>
                      </div>
                      <div class="text-[11px] text-slate-400 mt-0.5">
                        Remaining spaces in cohort: <strong class="text-slate-700 tabular-nums">{{ item.lesson.spaces }}</strong>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-4 shrink-0">
                    <div class="text-right">
                      <div class="text-sm font-bold text-slate-900 tabular-nums">
                        &pound;{{ item.lesson.price * item.quantity }}
                      </div>
                      <div class="text-[11px] text-slate-500 tabular-nums">
                        Qty: {{ item.quantity }}
                      </div>
                    </div>

                    <!-- Remove Button (Restores Spaces) -->
                    <button
                      @click="removeFromCart(item.lesson._id)"
                      class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Remove 1 space and restore to class"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Cart Subtotal -->
              <div v-if="cart.length > 0" class="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span class="text-sm font-semibold text-slate-700">Subtotal</span>
                <span class="text-xl font-bold text-slate-900 tabular-nums">&pound;{{ cartTotalPrice }}</span>
              </div>
            </div>
          </div>

          <!-- Right Column: Checkout Form (CST3145 Requirement) -->
          <div class="lg:col-span-5 space-y-6">
            <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
              <div>
                <h3 class="text-base font-bold tracking-tight text-slate-900">
                  Student & Parent Details
                </h3>
                <p class="text-xs text-slate-500 mt-1">
                  Please provide your contact information to finalize enrolment into the MongoDB registry.
                </p>
              </div>

              <form @submit.prevent="submitCheckout" class="space-y-4">
                <!-- Full Name Field with Regex Validation -->
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">
                    Student / Parent Full Name <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative">
                    <input
                      v-model="checkoutForm.name"
                      @input="touchField('name')"
                      type="text"
                      placeholder="e.g. Eleanor Vance"
                      class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                      :class="[
                        isNameValid 
                          ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                          : checkoutTouched.name && checkoutForm.name 
                            ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                            : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                      ]"
                    />
                    <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <CheckCircle2 v-if="isNameValid" class="w-4 h-4 text-emerald-500" />
                      <AlertCircle v-else-if="checkoutTouched.name && checkoutForm.name" class="w-4 h-4 text-rose-500" />
                    </div>
                  </div>
                  <p v-if="checkoutTouched.name && !isNameValid" class="text-[11px] text-rose-600 mt-1">
                    Name must contain letters and spaces only (no numbers or symbols).
                  </p>
                  <p v-else class="text-[11px] text-slate-400 mt-1">
                    Letters and spaces only.
                  </p>
                </div>

                <!-- Phone Number Field with Regex Validation -->
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number <span class="text-rose-500">*</span>
                  </label>
                  <div class="relative">
                    <input
                      v-model="checkoutForm.phone"
                      @input="touchField('phone')"
                      type="tel"
                      placeholder="e.g. 07911123456"
                      class="w-full px-3.5 py-2.5 text-sm bg-slate-50 focus:bg-white border rounded-lg focus:outline-none transition-colors"
                      :class="[
                        isPhoneValid 
                          ? 'border-emerald-300 focus:ring-2 focus:ring-emerald-500' 
                          : checkoutTouched.phone && checkoutForm.phone 
                            ? 'border-rose-300 focus:ring-2 focus:ring-rose-500' 
                            : 'border-slate-200 focus:ring-2 focus:ring-slate-900'
                      ]"
                    />
                    <div class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <CheckCircle2 v-if="isPhoneValid" class="w-4 h-4 text-emerald-500" />
                      <AlertCircle v-else-if="checkoutTouched.phone && checkoutForm.phone" class="w-4 h-4 text-rose-500" />
                    </div>
                  </div>
                  <p v-if="checkoutTouched.phone && !isPhoneValid" class="text-[11px] text-rose-600 mt-1">
                    Phone number must contain digits only (minimum 8 digits).
                  </p>
                  <p v-else class="text-[11px] text-slate-400 mt-1">
                    Numbers only (minimum 8 digits).
                  </p>
                </div>

                <!-- Order Pricing Summary -->
                <div class="p-4 bg-slate-50 rounded-lg border border-slate-100 space-y-2 text-xs">
                  <div class="flex items-center justify-between text-slate-600">
                    <span>Enrolled Activities:</span>
                    <span class="font-semibold text-slate-900 tabular-nums">{{ cartTotalQuantity }}</span>
                  </div>
                  <div class="flex items-center justify-between text-slate-600">
                    <span>Registration Fee:</span>
                    <span class="font-semibold text-emerald-600">&pound;0.00 (Free)</span>
                  </div>
                  <div class="border-t border-slate-200 pt-2 flex items-center justify-between font-bold text-sm text-slate-900">
                    <span>Total Payable:</span>
                    <span class="tabular-nums">&pound;{{ cartTotalPrice }}</span>
                  </div>
                </div>

                <!-- Error Message Banner -->
                <div v-if="checkoutError" class="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle class="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{{ checkoutError }}</span>
                </div>

                <!-- Checkout Button (Strictly Enabled ONLY When Form Valid and Cart Non-Empty) -->
                <button
                  type="submit"
                  :disabled="!canCheckout || submittingOrder"
                  :class="[
                    canCheckout && !submittingOrder
                      ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200',
                    'w-full py-3 px-4 text-sm font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-2'
                  ]"
                >
                  <Check v-if="canCheckout && !submittingOrder" class="w-4 h-4" />
                  <div v-if="submittingOrder" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>
                    {{ submittingOrder ? 'Submitting to MongoDB...' : 'Confirm Booking & Checkout' }}
                  </span>
                </button>

                <p v-if="!canCheckout && cart.length > 0" class="text-[11px] text-center text-slate-500">
                  Please provide a valid name and phone number to activate checkout.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Order Confirmation Receipt Modal (CST3145 Requirement) -->
    <div
      v-if="orderConfirmation"
      class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <Check class="w-6 h-6 stroke-3" />
          </div>
          <h3 class="text-xl font-bold tracking-tight text-slate-900">
            {{ orderCancelled ? 'Booking Cancelled' : 'Enrolment Confirmed!' }}
          </h3>
          <p class="text-xs text-slate-500" role="status">
            {{ cancellationMessage || 'Your booking was successfully processed and recorded in MongoDB.' }}
          </p>
        </div>

        <p v-if="cancellationError" class="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3" role="alert">
          {{ cancellationError }}
        </p>

        <div class="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3 text-xs">
          <div class="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span class="text-slate-500">Order ID:</span>
            <span class="font-mono text-slate-900 font-semibold truncate max-w-[200px]">
              {{ orderConfirmation.orderId }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">Student Name:</span>
            <span class="font-semibold text-slate-900">{{ orderConfirmation.order.name }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">Contact Phone:</span>
            <span class="font-semibold text-slate-900 font-mono">{{ orderConfirmation.order.phone }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-500">Total Paid:</span>
            <span class="font-bold text-slate-900 text-sm tabular-nums">&pound;{{ orderConfirmation.order.totalPrice }}</span>
          </div>
          <div class="pt-2 border-t border-slate-200/80">
            <span class="text-slate-500 block mb-1">Booked Lessons:</span>
            <ul class="space-y-1">
              <li 
                v-for="(item, idx) in orderConfirmation.order.items" 
                :key="idx" 
                class="flex items-center justify-between text-slate-700"
              >
                <span>&bull; {{ item.subject }} ({{ item.location }})</span>
                <span class="font-semibold tabular-nums">&pound;{{ item.price * item.quantity }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Modal Actions -->
        <div class="space-y-2 pt-1">
          <button
            v-if="!orderCancelled"
            @click="cancelBooking"
            :disabled="cancellingOrder"
            class="w-full py-2.5 px-4 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <X class="w-4 h-4" />
            <span>{{ cancellingOrder ? 'Cancelling…' : 'Cancel Booking' }}</span>
          </button>
          <button
            @click="downloadReceipt"
            :disabled="orderCancelled"
            class="w-full py-2.5 px-4 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
          >
            <Download class="w-4 h-4" />
            <span>Download Official Receipt (.txt)</span>
          </button>
          <button
            @click="orderConfirmation = null; showCart = false"
            class="w-full py-2.5 px-4 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center"
          >
            Return to Activities
          </button>
        </div>
      </div>
    </div>

    <!-- Quiet Human Footer -->
    <footer class="bg-white border-t border-slate-200 mt-auto py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          <span class="font-semibold text-slate-700">EduClub After-School Network</span> &bull; CST3145 Web Applications Coursework
        </div>
        <div class="flex items-center gap-6">
          <button @click="showCart = false; showContact = false" class="hover:text-slate-900 transition-colors cursor-pointer">Activities</button>
          <a href="#parent-reviews" @click="showCart = false; showContact = false" class="hover:text-slate-900 transition-colors">Reviews</a>
          <button @click="showContact = true; showCart = false" class="hover:text-slate-900 transition-colors cursor-pointer">Contact</button>
          <span>Node.js &bull; Express &bull; MongoDB &bull; Vue.js</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  ShoppingBag,
  Search,
  ArrowUp,
  ArrowDown,
  MapPin,
  Check,
  X,
  Trash2,
  Download,
  SlidersHorizontal,
  Clock,
  Star,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Send,
  MessageSquare
} from 'lucide-vue-next';

const API_BASE = import.meta.env.PROD
  ? 'https://educ-zdgo.onrender.com'
  : 'http://localhost:3000';

interface Lesson {
  _id: string;
  subject: string;
  location: string;
  price: number;
  spaces: number;
  initialSpaces: number;
  image: string;
  rating: number;
  reviewsCount: number;
  category: string;
  dayTime: string;
  description: string;
}

interface CartItem {
  lesson: Lesson;
  quantity: number;
}

interface OrderConfirmation {
  orderId: string;
  order: {
    name: string;
    phone: string;
    totalPrice: number;
    items: {
      subject: string;
      location: string;
      price: number;
      quantity: number;
    }[];
  };
}

// Reactive State
const lessons = ref<Lesson[]>([]);
const filteredLessons = ref<Lesson[]>([]);
const searchResults = ref<Lesson[] | null>(null);
const cart = ref<CartItem[]>([]);
const showCart = ref(false);
const showContact = ref(false);
const showApiDocs = ref(false);
const loading = ref(true);
const resetting = ref(false);
const submittingOrder = ref(false);
const orderConfirmation = ref<OrderConfirmation | null>(null);
const checkoutError = ref('');
const cancellingOrder = ref(false);
const orderCancelled = ref(false);
const cancellationMessage = ref('');
const cancellationError = ref('');

// Search & Filter State
const searchQuery = ref('');
const selectedLocation = ref('All');
const locationFilters = ['All', 'Hendon', 'Camden', 'Westminster', 'Greenwich', 'Kensington', 'Islington', 'Chelsea', 'Richmond'];

// Sorting State (CST3145 requirement)
const sortKey = ref<'subject' | 'location' | 'price' | 'spaces'>('subject');
const sortOrder = ref<'asc' | 'desc'>('asc');

const sortAttributes = [
  { key: 'subject' as const, label: 'Subject' },
  { key: 'location' as const, label: 'Location' },
  { key: 'price' as const, label: 'Price' },
  { key: 'spaces' as const, label: 'Availability' }
];

// Checkout Form State (CST3145 requirement)
const checkoutForm = ref({
  name: '',
  phone: ''
});

const checkoutTouched = ref({
  name: false,
  phone: false
});

// Contact Form State
const contactForm = ref({
  name: '',
  email: '',
  phone: '',
  subject: 'Enrolment Assistance',
  message: ''
});

const contactTouched = ref({
  name: false,
  email: false,
  phone: false,
  message: false
});

const contactSending = ref(false);
const contactSuccess = ref<{ inquiryId: string; message: string } | null>(null);
const contactError = ref('');

// Logs and Live Test Bench State
const serverLogs = ref<any[]>([]);
const ordersCount = ref(0);
const testResult = ref<any | null>(null);

// Regex Validators
// Name: Letters and spaces only
const isNameValid = computed(() => {
  const trimmed = checkoutForm.value.name.trim();
  return trimmed.length >= 2 && /^[a-zA-Z\s]+$/.test(trimmed);
});

// Phone: Digits only, minimum 8 digits
const isPhoneValid = computed(() => {
  const trimmed = checkoutForm.value.phone.trim();
  return trimmed.length >= 8 && /^[0-9]+$/.test(trimmed);
});

// Contact Form Validators
const isContactNameValid = computed(() => {
  const trimmed = contactForm.value.name.trim();
  return trimmed.length >= 2 && /^[a-zA-Z\s]+$/.test(trimmed);
});

const isContactEmailValid = computed(() => {
  const trimmed = contactForm.value.email.trim();
  return trimmed.length > 3 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
});

const isContactPhoneValid = computed(() => {
  const trimmed = contactForm.value.phone.trim();
  if (!trimmed) return true; // Optional field
  return trimmed.length >= 8 && /^[0-9]+$/.test(trimmed);
});

const isContactMessageValid = computed(() => {
  return contactForm.value.message.trim().length >= 10;
});

const canSubmitContact = computed(() => {
  return (
    isContactNameValid.value &&
    isContactEmailValid.value &&
    isContactPhoneValid.value &&
    isContactMessageValid.value
  );
});

// Checkout button strictly enabled only when cart has items and inputs are valid
const canCheckout = computed(() => {
  return cart.value.length > 0 && isNameValid.value && isPhoneValid.value;
});

// Cart Totals
const cartTotalQuantity = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.quantity, 0);
});

const cartTotalPrice = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.lesson.price * item.quantity, 0);
});

// Fetch lessons from Express / MongoDB backend
async function fetchLessons(): Promise<boolean> {
  loading.value = true;
  try {
    const res = await fetch(`${API_BASE}/api/lessons`);
    if (!res.ok) throw new Error('Failed to fetch lessons');
    const data = await res.json();
    lessons.value = data;
    filterLessons();
    return true;
  } catch (err) {
    console.error('Error fetching lessons:', err);
    return false;
  } finally {
    loading.value = false;
  }
}

// Fetch live logger entries from backend
async function fetchServerLogs() {
  try {
    const res = await fetch(`${API_BASE}/api/logs`);
    if (res.ok) {
      const data = await res.json();
      serverLogs.value = data.logs || [];
    }
    const healthRes = await fetch(`${API_BASE}/api/health`);
    if (healthRes.ok) {
      const healthData = await healthRes.json();
      ordersCount.value = healthData.database?.collections?.orders || 0;
    }
  } catch (err) {
    console.error('Error fetching server logs:', err);
  }
}

// Search debounce timer
let searchTimeout: ReturnType<typeof setTimeout> | null = null;
let searchRequestId = 0;
function handleSearchInput() {
  if (searchTimeout !== null) clearTimeout(searchTimeout);
  const query = searchQuery.value.trim();
  const requestId = ++searchRequestId;
  searchResults.value = null;
  filterLessons();

  if (!query) {
    searchTimeout = null;
    return;
  }

  searchTimeout = setTimeout(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/lessons/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        throw new Error(`Lesson search failed (${res.status})`);
      }

      const results: Lesson[] = await res.json();
      if (requestId !== searchRequestId || query !== searchQuery.value.trim()) return;
      if (!Array.isArray(results)) {
        throw new Error('Lesson search returned an invalid response.');
      }

      applySpacesFromCatalog(results);
      searchResults.value = results;
      filterLessons();
    } catch (error) {
      if (requestId === searchRequestId && query === searchQuery.value.trim()) {
        console.error('Search API error:', error);
      }
    } finally {
      if (requestId === searchRequestId) searchTimeout = null;
    }
  }, 250);
}

function clearSearchQuery() {
  searchQuery.value = '';
  handleSearchInput();
}

// Filter lessons based on search results, query, and location
function filterLessons() {
  const query = searchQuery.value.trim().toLowerCase();
  const source = query && searchResults.value !== null
    ? searchResults.value
    : lessons.value;
  filteredLessons.value = source.filter(lesson => {
    const matchesLocation = selectedLocation.value === 'All' || lesson.location.toLowerCase() === selectedLocation.value.toLowerCase();
    const matchesSearch = !query || searchResults.value !== null ||
      lesson.subject.toLowerCase().includes(query) ||
      lesson.location.toLowerCase().includes(query) ||
      lesson.category.toLowerCase().includes(query) ||
      lesson.description.toLowerCase().includes(query) ||
      lesson.price.toString().includes(query);

    return matchesLocation && matchesSearch;
  });
}

// Apply local deducted spaces to any refreshed array
function applySpacesFromCatalog(sourceArray: Lesson[]) {
  sourceArray.forEach(remote => {
    const local = lessons.value.find(lesson => lesson._id === remote._id);
    if (local) {
      remote.spaces = local.spaces;
    }
  });
}

// Sorted and filtered lessons list
const filteredAndSortedLessons = computed(() => {
  const items = [...filteredLessons.value];
  const order = sortOrder.value === 'asc' ? 1 : -1;

  return items.sort((a, b) => {
    if (sortKey.value === 'price') {
      return (a.price - b.price) * order;
    }
    if (sortKey.value === 'spaces') {
      return (a.spaces - b.spaces) * order;
    }
    if (sortKey.value === 'subject') {
      return a.subject.localeCompare(b.subject) * order;
    }
    if (sortKey.value === 'location') {
      return a.location.localeCompare(b.location) * order;
    }
    return 0;
  });
});

// Add to Cart handler (Decrements spaces)
function addToCart(lesson: Lesson) {
  if (lesson.spaces <= 0) return;

  // Decrement spaces in local reactive state
  lesson.spaces -= 1;

  // Add or increment in cart
  const existingIndex = cart.value.findIndex(item => item.lesson._id === lesson._id);
  if (existingIndex > -1) {
    cart.value[existingIndex].quantity += 1;
  } else {
    cart.value.push({
      lesson,
      quantity: 1
    });
  }

  fetchServerLogs();
}

// Remove from Cart handler (Restores spaces)
function removeFromCart(lessonId: string) {
  const itemIndex = cart.value.findIndex(item => item.lesson._id === lessonId);
  if (itemIndex === -1) return;

  const item = cart.value[itemIndex];
  
  // Find lesson and restore spaces
  const lesson = lessons.value.find(l => l._id === lessonId);
  if (lesson) {
    lesson.spaces += 1;
  }

  // Decrement quantity or remove from cart
  if (item.quantity > 1) {
    item.quantity -= 1;
  } else {
    cart.value.splice(itemIndex, 1);
  }

  // If cart is now empty and user is on cart view, keep them or let them switch
}

// Toggle Cart View
function toggleCart() {
  if (cart.value.length === 0 && !showCart.value) return;
  showCart.value = !showCart.value;
  showContact.value = false;
  showApiDocs.value = false;
}

function touchField(field: 'name' | 'phone') {
  checkoutTouched.value[field] = true;
}

// Submit Checkout Order (POST /api/orders)
async function submitCheckout() {
  if (!canCheckout.value || submittingOrder.value) return;

  submittingOrder.value = true;
  try {
    // The server resolves lesson details and reserves spaces from stored data.
    const lessonIDs: string[] = [];
    cart.value.forEach(c => {
      for (let i = 0; i < c.quantity; i++) {
        lessonIDs.push(c.lesson._id);
      }
    });

    const orderPayload = {
      name: checkoutForm.value.name.trim(),
      phone: checkoutForm.value.phone.trim(),
      lessonIDs
    };

    // POST order to Express backend
    const orderRes = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });

    if (!orderRes.ok) {
      const err = await orderRes.json();
      throw new Error(err.error || 'Failed to place order');
    }

    const orderData = await orderRes.json();

    await fetchLessons();

    // Save confirmation modal info
    orderConfirmation.value = orderData;
    orderCancelled.value = false;
    cancellationMessage.value = '';
    cancellationError.value = '';

    // 5. Clear cart and reset form
    cart.value = [];
    checkoutForm.value = { name: '', phone: '' };
    checkoutTouched.value = { name: false, phone: false };
    checkoutError.value = '';

    // Refresh logs & database stats
    await fetchServerLogs();
  } catch (err: any) {
    checkoutError.value = err.message || 'Failed to place order. Please try again.';
  } finally {
    submittingOrder.value = false;
  }
}

async function cancelBooking() {
  const orderId = orderConfirmation.value?.orderId;
  if (!orderId || cancellingOrder.value || orderCancelled.value) return;
  if (!window.confirm('Are you sure you want to cancel this booking?')) return;

  cancellingOrder.value = true;
  cancellationError.value = '';
  try {
    const res = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Failed to cancel booking. Please try again.');
    }

    orderCancelled.value = true;
    cancellationMessage.value = data.message || 'Booking cancelled successfully. Spaces have been restored.';

    if (!(await fetchLessons())) {
      cancellationError.value = 'The booking was cancelled, but lesson availability could not be refreshed. Please reload the page.';
    }
    await fetchServerLogs();
  } catch (err) {
    cancellationError.value = err instanceof Error
      ? err.message
      : 'Failed to cancel booking. Please try again.';
  } finally {
    cancellingOrder.value = false;
  }
}

// Reset Database (POST /api/lessons/reset)
async function resetDatabase() {
  resetting.value = true;
  try {
    const res = await fetch(`${API_BASE}/api/lessons/reset`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      lessons.value = data.lessons;
      cart.value = [];
      filterLessons();
      await fetchServerLogs();
    }
  } catch (e) {
    console.error('Reset error:', e);
  } finally {
    resetting.value = false;
  }
}

// Test REST API endpoint in test bench
async function testEndpoint(endpoint: string) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`);
    const data = await res.json();
    testResult.value = { endpoint, data };
    fetchServerLogs();
  } catch (e: any) {
    testResult.value = { endpoint, data: { error: e.message } };
  }
}

// Download Official Receipt File
function downloadReceipt() {
  if (!orderConfirmation.value) return;

  const order = orderConfirmation.value.order;
  const orderId = orderConfirmation.value.orderId;
  const dateStr = new Date().toLocaleString('en-GB', {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const itemsList = order.items.map(item => 
    `  * ${item.subject.padEnd(28, ' ')} | Location: ${item.location.padEnd(12, ' ')} | Qty: ${item.quantity} | Amount: £${item.price * item.quantity}`
  ).join('\n');

  const receiptContent = 
`======================================================================
                     EDUCLUB AFTER-SCHOOL NETWORK
                       OFFICIAL BOOKING RECEIPT
======================================================================

Order Reference ID:  ${orderId}
Booking Timestamp:   ${dateStr}

CUSTOMER INFORMATION
----------------------------------------------------------------------
Student / Parent:    ${order.name}
Contact Telephone:   ${order.phone}

BOOKED LESSONS & SESSIONS
----------------------------------------------------------------------
${itemsList}

SUMMARY
----------------------------------------------------------------------
Total Enrolled Sessions: ${order.items.reduce((acc, it) => acc + it.quantity, 0)}
Registration Fee:        £0.00 (Waived)
Total Paid:              £${order.totalPrice}
Payment Status:          PAID & CONFIRMED
Registry Status:         Reserved in MongoDB Database

IMPORTANT INFORMATION
----------------------------------------------------------------------
- Please present this confirmation receipt at the first session.
- Class cohorts are strictly limited to 5 students.
- Instructors are DBS certified and verify attendance at the venue.
- For queries or adjustments, contact: enrolments@educlub.ac.uk

======================================================================
              Thank you for learning with EduClub!
======================================================================
`;

  const blob = new Blob([receiptContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `EduClub-Receipt-${orderId.slice(-8).toUpperCase()}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function handleImageError(event: Event) {
  const img = event.target as HTMLImageElement;
  // Fallback to a solid SVG placeholder if image fails to load
  img.src = "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22400%22%20height%3D%22300%22%20viewBox%3D%220%200%20400%20300%22%3E%3Crect%20fill%3D%22%23f1f5f9%22%20width%3D%22400%22%20height%3D%22300%22%2F%3E%3Ctext%20fill%3D%22%2364748b%22%20font-family%3D%22sans-serif%22%20font-size%3D%2216%22%20x%3D%2250%25%22%20y%3D%2250%25%22%20text-anchor%3D%22middle%22%20dominant-baseline%3D%22middle%22%3EEduClub%20Activity%3C%2Ftext%3E%3C%2Fsvg%3E";
}

function scrollToActivities() {
  const el = document.getElementById('activities-section');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function touchContactField(field: 'name' | 'email' | 'phone' | 'message') {
  contactTouched.value[field] = true;
}

// Submit Contact Message to MongoDB (POST /api/contact)
async function submitContact() {
  if (!canSubmitContact.value || contactSending.value) return;

  contactSending.value = true;
  contactError.value = '';

  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: contactForm.value.name.trim(),
        email: contactForm.value.email.trim(),
        phone: contactForm.value.phone.trim(),
        subject: contactForm.value.subject,
        message: contactForm.value.message.trim()
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit your message.');
    }

    contactSuccess.value = {
      inquiryId: data.inquiryId || `INQ-${Date.now().toString(36).toUpperCase()}`,
      message: data.message || 'Thank you for reaching out! Your message has been received and our team will get back to you shortly.'
    };

    // Reset form
    contactForm.value = {
      name: '',
      email: '',
      phone: '',
      subject: 'Enrolment Assistance',
      message: ''
    };
    contactTouched.value = {
      name: false,
      email: false,
      phone: false,
      message: false
    };

    await fetchServerLogs();
  } catch (err: any) {
    contactError.value = err.message || 'Unable to connect to the server. Please try again.';
  } finally {
    contactSending.value = false;
  }
}

onMounted(() => {
  fetchLessons();
  fetchServerLogs();
});
</script>
