<!-- This is the home view - which shows a dashboard -->
<template>
  <main>
    <div>
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Dashboard
      </h1>
      <br />
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="ml-10"></div>
        <div class="flex flex-col col-span-2">
          <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
              Events Attendance
          </h1>

          <div v-if="loading" class="flex justify-center mt-10 font-semibold text-gray-600">Loading...</div>
          <div v-else-if="error" class="mt-10 text-center">
            <p class="font-semibold text-red-700">{{ error }}</p>
            <button class="mt-3 bg-red-700 text-white rounded px-4 py-2" @click="getAttendanceData">
              Retry
            </button>
          </div>
          <div v-else-if="!recentEvents.length" class="flex justify-center mt-10">No events found.</div>
          <table v-else class="min-w-full shadow-md rounded">
            <thead class="bg-gray-50 text-xl">
              <tr class="p-4 text-left">
                <th class="p-4 text-left">Event Name</th>
                <th class="p-4 text-left">Event Date</th>
                <th class="p-4 text-left">Number of Attendees</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-300"> 
              <tr
                @click="editEvent(event._id)"
                v-for="event in recentEvents"
                :key="event._id"
              >
                <td class="p-2 text-left">{{ event.name }}</td>
                <td class="p-2 text-left">{{ formatDate(event.date) }}</td>
                <td class="p-2 text-left">{{ event.attendees.length }}</td>
              </tr>
            </tbody>
          </table>
          
          <div v-if="recentEvents.length">
            <AttendanceChart
              v-if="!loading && !error"
              :label="labels"
              :chart-data="chartData"
            ></AttendanceChart>

          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="ml-10"></div>
        <div class="flex flex-col col-span-2">
          <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
              Clients by Zip Code
          </h1>

          <div v-if="zipLoading" class="flex justify-center mt-10 font-semibold text-gray-600">Loading...</div>
          <div v-else-if="zipError" class="mt-10 text-center">
            <p class="font-semibold text-red-700">{{ zipError }}</p>
            <button class="mt-3 bg-red-700 text-white rounded px-4 py-2" @click="getZipData">
              Retry
            </button>
          </div>
          <div v-else-if="!zips.length" class="flex justify-center mt-10">No clients found.</div>
          <table v-else class="min-w-full shadow-md rounded">
            <thead class="bg-gray-50 text-xl">
              <tr class="p-4 text-left">
                <th class="p-4 text-left">Zip Number</th>
                <th class="p-4 text-left">Client Count</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-300">
              <tr
                v-for="zip in zips"
                :key="zip._id"
              >
                <td class="p-2 text-left">{{ zip._id }}</td>
                <td class="p-2 text-left">{{ zip.count }}</td>
              </tr>
            </tbody>
          </table>
          <div v-if="zips.length" class="flex justify-center mt-10">
            <ZipChart
              v-if="!zipLoading && !zipError"
              :label="zipLabels"
              :chart-data="zipChartData"
            ></ZipChart>

          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AttendanceChart from '../components/barChart.vue'
import ZipChart from '../components/donutZipChart.vue'
import { getAttendance, getClientsByZipCode } from '../api/api'
import { useApi } from '../composables/useApi'

// Formats an ISO date (e.g. "2026-03-15T00:00:00.000Z") as MM/DD/YYYY
function formatDate(date) {
  const isoDate = new Date(date)
  const year = isoDate.getUTCFullYear()
  const month = String(isoDate.getUTCMonth() + 1).padStart(2, '0')
  const day = String(isoDate.getUTCDate()).padStart(2, '0')
  return `${month}/${day}/${year}`
}

const router = useRouter()


// data property becomes ref
const recentEvents = ref([])
const zips = ref([])
const labels = ref([])
const chartData = ref([])
const zipLabels = ref([])
const zipChartData = ref([])

// F2: dashboard API requests use the shared useApi composable
const { loading, error, execute: loadAttendance } = useApi(getAttendance)
const { loading: zipLoading, error: zipError, execute: loadZipData } = useApi(getClientsByZipCode)



// method is now a plain async function
async function getAttendanceData() {
      try {
        const attendance = await loadAttendance();
        recentEvents.value = attendance;
        labels.value = attendance.map(
          (item) => `${item.name} (${formatDate(item.date)})`
        )
        chartData.value = attendance.map((item) => item.attendees.length)
      } catch (err) {
        console.error('Failed to load attendance data:', err)
      }
  }


// methods.getZipData --> plain async function
async function getZipData() {
      try {
        const zipdata = await loadZipData();
        zips.value = zipdata;
        zipLabels.value = zipdata.map((item) => item._id)
        zipChartData.value = zipdata.map((item) => item.count)
      } catch (err) {
        console.error('Failed to load zip-code data:', err)
      }
    }

// Options API never defined editEvent(), therefore clicking a row results into an error.
function editEvent(eventId) {
  router.push({ name: 'eventdetails', params: { id: eventId } } ) 
  }

// mounted() -> onMounted()
onMounted (() => {
  getAttendanceData()
  getZipData()
})

</script>
