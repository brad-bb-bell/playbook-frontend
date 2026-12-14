<template>
  <!-- Loading Overlay -->
  <div
    v-if="isLoading"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90"
  >
    <div class="text-center text-white">
      <div
        class="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-600 border-t-white"
      ></div>
      <p class="font-anek-devanagari text-xl">Retrieving Data</p>
    </div>
  </div>

  <main class="bg-black">
    <h1 class="py-4 text-center font-matemasie text-6xl tracking-wider text-white">Playbook</h1>

    <section class="py-4 text-center">
      <Button size="lg" variant="default" class="" @click="openNewBetModal">Enter New Bet</Button>
    </section>

    <section class="py-4 text-center font-anek-devanagari text-xl text-white">
      <div class="mx-auto flex max-w-[500px] justify-center gap-4">
        <Card class="w-[222px]">
          <CardHeader>
            <CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger>{{ selectedSport }}</DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    v-for="sport in allSports"
                    :key="sport"
                    @click="handleSportClick(sport)"
                    >{{ sport }}</DropdownMenuItem
                  >
                </DropdownMenuContent>
              </DropdownMenu>
              &nbsp;
              <DropdownMenu>
                <DropdownMenuTrigger>{{ selectedSeason }}</DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    v-for="season in allSeasons"
                    :key="season"
                    @click="handleSeasonClick(season)"
                    >{{ season }}</DropdownMenuItem
                  >
                </DropdownMenuContent>
              </DropdownMenu>
            </CardTitle>
            <hr class="mx-auto mt-auto w-3/4 border-gray-300" />
          </CardHeader>
          <CardContent>
            <p>Record: {{ record }}</p>
            <p :class="{ 'text-red-500': amountTotal < 0 }">Winnings: ${{ amountTotal }}</p>
          </CardContent>
        </Card>

        <Card class="w-[222px]">
          <CardHeader>
            <CardTitle
              >{{ pendingBets.length }} Pending
              {{ pendingBets.length === 1 ? 'Bet' : 'Bets' }}</CardTitle
            >
            <hr class="mx-auto mt-auto w-3/4 border-gray-300" />
          </CardHeader>
          <CardContent>
            <p>At Risk: ${{ totalAtRisk }}</p>
            <p>Potential: ${{ totalPotentialWinnings }}</p>
          </CardContent>
        </Card>
      </div>
    </section>

    <!-- Chart -->
    <section class="mx-auto w-full max-w-[800px] py-4 sm:w-4/5">
      <apexchart type="line" :options="chartOptions" :series="chartSeries"></apexchart>
    </section>

    <!-- Bet Carousel -->
    <section class="py-4">
      <h2 class="justify-center text-center font-anek-devanagari text-2xl text-white">
        <DropdownMenu>
          <DropdownMenuTrigger>{{ selectedBetResult }}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              v-for="result in resultFilterOptions"
              :key="result"
              @click="handleResultClick(result)"
              >{{ result }}</DropdownMenuItem
            >
          </DropdownMenuContent> </DropdownMenu
        >&nbsp;
        <DropdownMenu>
          <DropdownMenuTrigger>{{ selectedSport }}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              v-for="sport in allSports"
              :key="sport"
              @click="handleSportClick(sport)"
              >{{ sport }}</DropdownMenuItem
            >
          </DropdownMenuContent> </DropdownMenu
        >&nbsp;
        <DropdownMenu>
          <DropdownMenuTrigger>{{ selectedSeason }}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              v-for="season in allSeasons"
              :key="season"
              @click="handleSeasonClick(season)"
              >{{ season }}</DropdownMenuItem
            >
          </DropdownMenuContent> </DropdownMenu
        >&nbsp;&nbsp;Bets
      </h2>
      <div class="mx-auto flex w-full max-w-[800px] px-14 sm:w-4/5 sm:px-0">
        <Carousel class="w-full" :opts="{ align: 'start', loop: 'true' }">
          <CarouselContent class="w-full max-w-[300px]">
            <!-- Empty state: a blank ticket in the same shape as the bet tickets -->
            <CarouselItem v-if="cardCarousel.length === 0" class="mx-1">
              <div class="flex h-full flex-col font-anek-devanagari text-zinc-900">
                <div
                  class="flex flex-col gap-2.5 rounded-t-2xl bg-zinc-700 px-5 pb-4 pt-3.5 text-white"
                >
                  <div class="flex gap-1.5 text-sm font-semibold tracking-wider">
                    <span>{{ selectedSport }}</span
                    ><span aria-hidden="true">·</span><span>{{ selectedSeason }}</span>
                  </div>
                  <span class="pt-1 font-bebas text-3xl leading-none">No Bets</span>
                </div>
                <div
                  class="flex min-h-[180px] flex-1 flex-col items-center justify-center gap-1 rounded-b-2xl bg-white px-5 py-6 text-center"
                >
                  <p class="m-0 text-lg font-semibold">
                    No {{ selectedBetResult === 'All' ? '' : selectedBetResult.toLowerCase() }}
                    bets to show
                  </p>
                  <p class="m-0 text-[15px] text-zinc-600">
                    {{
                      selectedBetResult === 'All'
                        ? 'Enter a bet to get started.'
                        : 'Try another filter above.'
                    }}
                  </p>
                </div>
              </div>
            </CarouselItem>
            <CarouselItem v-for="bet in cardCarousel" :key="bet._id" class="mx-1">
              <button
                type="button"
                class="block h-full w-full rounded-2xl text-left transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
                :aria-label="`Open ${getBetTypeLabel(bet.betType)} bet: ${bet.team.join(', ')}, ${bet.result}`"
                @click="openEditBetModal(bet)"
              >
                <BetTicket
                  preview
                  :bet="bet"
                  :bet-type-label="getBetTypeLabel(bet.betType)"
                  :multi-leg="isMultiLegType(bet.betType)"
                />
              </button>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>

    <!-- Stats by Bet Type: selected season, then all seasons combined -->
    <section
      v-for="row in statsByTypeRows"
      :key="row.title"
      class="py-4 text-center font-anek-devanagari text-xl text-white"
    >
      <h2 class="text-center font-anek-devanagari text-2xl text-white">{{ row.title }}</h2>
      <div class="mx-auto mt-4 grid w-4/5 max-w-[800px] grid-cols-2 gap-4 md:grid-cols-3">
        <Card v-for="stats in row.stats" :key="stats.betType">
          <CardHeader>
            <CardTitle>{{ stats.label }}</CardTitle>
            <hr class="mx-auto mt-auto w-3/4 border-gray-300" />
          </CardHeader>
          <CardContent>
            <p>{{ stats.record }}</p>
            <p :class="{ 'text-red-500': stats.net < 0 }">Net: ${{ stats.net }}</p>
            <p v-if="stats.pending" class="text-sm text-gray-400">{{ stats.pending }} pending</p>
          </CardContent>
        </Card>
      </div>
    </section>
  </main>

  <!-- Edit Bet Modal: opens on the read-only ticket; Edit flips it to the form -->
  <BetModal
    v-model:open="showEditBetModal"
    title="Modify Bet"
    :description="isEditingBet ? 'Bet details form' : 'Bet ticket'"
    :show-ticket="!isEditingBet"
    @submit="handleEditSubmit"
  >
    <template #ticket>
      <BetTicket
        v-if="ticketBet._id"
        :bet="ticketBet"
        :bet-type-label="getBetTypeLabel(ticketBet.betType)"
        :multi-leg="isMultiLegType(ticketBet.betType)"
        :saving="isSavingResult"
        @update:result="updateTicketResult"
        @edit="startEditingBet"
        @delete="deleteBet(ticketBet._id)"
        @close="closeEditBetModal"
      />
      <p v-if="editBetError" class="mt-1 text-center text-sm text-red-400">
        {{ editBetError }}
      </p>
    </template>
    <template #header>
      <!-- -mb-6 cancels the header's bottom padding (sized for New Bet's Upload
           Ticket) so the gaps above and below the reel match -->
      <div class="-mb-6 flex justify-center pt-0.5">
        <ResultReel v-model="editBet.result" />
      </div>
    </template>
    <div class="mb-2 text-center">
      <DropdownMenu>
        <DropdownMenuTrigger class="text-xl">{{ editBet.sport }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="sport in modalSportOptions"
            :key="sport"
            @click="this.editBet.sport = sport"
            >{{ sport }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
      &nbsp;
      <DropdownMenu>
        <DropdownMenuTrigger class="text-xl">{{ editBet.season }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="season in modalSeasonOptions"
            :key="season"
            @click="this.editBet.season = season"
            >{{ season }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
      <br />
      <DropdownMenu>
        <DropdownMenuTrigger>{{ getBetTypeLabel(editBet.betType) }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="(label, key) in betTypeLabels"
            :key="key"
            @click="handleEditBetTypeClick(key)"
            >{{ label }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <div class="grid max-w-md grid-cols-[auto,1fr] items-center gap-x-4 gap-y-2">
      <template v-if="editBet.betType !== 'future'">
        <label for="week" class="text-left">Week:</label>
        <Input id="week" type="number" class="w-2/3" required v-model="editBet.week" />
      </template>

      <template v-for="(leg, index) in editBet.legs" :key="index">
        <label :for="`edit-team-${index}`" class="text-left">{{
          isMultiLegType(editBet.betType) ? `Team ${index + 1}:` : 'Team:'
        }}</label>
        <div class="flex items-center gap-1">
          <TeamCombobox
            v-if="editBet.sport === 'NFL' && editBet.betType !== 'future'"
            :id="`edit-team-${index}`"
            class="w-2/3"
            required
            v-model="leg.team"
          />
          <Input
            v-else
            :id="`edit-team-${index}`"
            type="text"
            class="w-2/3"
            required
            v-model="leg.team"
          />
          <button
            v-if="editBet.betType === 'parlay' && editBet.legs.length > 2"
            type="button"
            aria-label="Remove leg"
            class="px-1 text-gray-400 hover:text-red-500"
            @click="removeParlayLeg(editBet, index)"
          >
            ✕
          </button>
        </div>

        <template v-if="editBet.betType !== 'future'">
          <label :for="`edit-opponent-${index}`" class="text-left">Opponent:</label>
          <TeamCombobox
            v-if="editBet.sport === 'NFL'"
            :id="`edit-opponent-${index}`"
            class="w-2/3"
            v-model="leg.opponent"
          />
          <Input
            v-else
            :id="`edit-opponent-${index}`"
            type="text"
            class="w-2/3"
            v-model="leg.opponent"
          />
        </template>

        <template v-if="editBet.betType !== 'moneyline' && editBet.betType !== 'future'">
          <label :for="`edit-line-${index}`" class="text-left">Line:</label>
          <Input
            :id="`edit-line-${index}`"
            type="text"
            class="w-2/3"
            :required="editBet.betType !== 'parlay'"
            v-model="leg.line"
          />
        </template>
      </template>

      <template v-if="editBet.betType === 'parlay'">
        <span></span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          class="w-2/3"
          @click="addParlayLeg(editBet)"
          >+ Add Leg</Button
        >
      </template>

      <label for="betAmount" class="text-left">Bet Amount:</label>
      <Input
        id="betAmount"
        type="number"
        step="1"
        class="w-2/3"
        required
        v-model="editBet.betAmount"
      />

      <label for="odds" class="text-left">Odds:</label>
      <Input id="odds" type="text" class="w-2/3" required v-model="editBet.odds" />

      <label for="payout" class="text-left">Payout:</label>
      <Input
        id="payout"
        type="number"
        step="1"
        class="w-2/3"
        required
        v-model="editBet.betPayout"
      />

      <label for="note" class="text-left">Notes:</label>
      <Textarea id="note" class="w-full" v-model="editBet.notes" />
    </div>

    <p v-if="editBetError" class="mt-2 text-center text-sm text-red-500">
      {{ editBetError }}
    </p>
    <template #footer>
      <div class="grid w-full grid-cols-3 gap-2">
        <Button type="button" variant="destructive" class="w-full" @click="deleteBet(editBet._id)"
          >Delete</Button
        >
        <Button type="button" variant="secondary" class="w-full" @click="cancelEditingBet"
          >Cancel</Button
        >
        <Button type="submit" class="w-full" :class="resultStyle(editBet.result).button"
          >Save</Button
        >
      </div>
    </template>
  </BetModal>

  <!-- New Bet Modal. With a batch of uploaded tickets it opens on the ticket
       review instead; Edit flips it to this form, loaded with that ticket. -->
  <BetModal
    :open="showNewBetModal"
    :title="isBatchMode ? 'Review Tickets' : 'Enter New Bet'"
    :description="isBatchMode && !isBatchEditing ? 'Uploaded ticket review' : 'Bet details form'"
    :show-ticket="isBatchMode && !isBatchEditing"
    @update:open="!$event && closeNewBetModal()"
    @submit="handleSubmit"
    @dragover.prevent
    @drop.prevent
  >
    <template #ticket>
      <TicketReview
        v-if="isBatchMode"
        :items="batchItems"
        :index="batchIndex"
        :bet="newBetPreview"
        :bet-type-label="getBetTypeLabel(newBet.betType)"
        :multi-leg="isMultiLegType(newBet.betType)"
        :saving="isSavingBatchTicket"
        :error="newBetError"
        :duplicate="!!batchDuplicate"
        @select="selectBatchTicket"
        @approve="approveBatchTicket"
        @edit="isBatchEditing = true"
        @skip="skipBatchTicket"
        @retry="retryBatchTicket"
        @update:result="newBet.result = $event"
        @done="closeNewBetModal"
        @cancel="closeNewBetModal"
      />
    </template>
    <template #header>
      <div v-if="isBatchMode" class="text-center">
        <p class="text-sm text-muted-foreground">
          Ticket {{ batchIndex + 1 }} of {{ batchItems.length }}
        </p>
        <img
          v-if="batchItem"
          :src="batchItem.url"
          :alt="`Screenshot of ticket ${batchIndex + 1}`"
          class="mx-auto mt-2 max-h-28 rounded-md object-contain"
        />
      </div>
      <div v-else class="text-center">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          class="px-4 outline-dashed outline-1 outline-offset-[-4px] outline-zinc-500/70"
          :class="{ 'ring-2 ring-primary ring-offset-2': isDraggingTicket }"
          :disabled="isParsingTicket"
          @click="$refs.ticketInput.click()"
          @dragenter.prevent="isDraggingTicket = true"
          @dragover.prevent="isDraggingTicket = true"
          @dragleave.prevent="isDraggingTicket = false"
          @drop.prevent="handleTicketDrop"
          >{{ isParsingTicket ? 'Reading ticket…' : 'Upload Ticket' }}</Button
        >
        <input
          ref="ticketInput"
          type="file"
          accept="image/*"
          multiple
          class="hidden"
          aria-label="Upload ticket screenshot"
          @change="handleTicketUpload"
        />
        <p v-if="parseError" class="mt-1 text-sm text-red-500">{{ parseError }}</p>
      </div>
    </template>
    <div class="mb-2 text-center">
      <DropdownMenu>
        <DropdownMenuTrigger class="text-xl">{{ modalSelectedSport }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="sport in modalSportOptions"
            :key="sport"
            @click="handleModalSportClick(sport)"
            >{{ sport }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
      &nbsp;
      <DropdownMenu>
        <DropdownMenuTrigger class="text-xl">{{ modalSelectedSeason }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="season in modalSeasonOptions"
            :key="season"
            @click="handleModalSeasonClick(season)"
            >{{ season }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
      <br />
      <DropdownMenu>
        <DropdownMenuTrigger>{{ modalSelectedBetType }}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            v-for="betType in betTypeLabels"
            :key="betType"
            @click="handleModalBetTypeClick(betType)"
            >{{ betType }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <div class="grid max-w-md grid-cols-[auto,1fr] items-center gap-x-4 gap-y-2">
      <template v-if="modalSelectedBetTypeValue !== 'future'">
        <label for="week" class="text-left">Week:</label>
        <Input id="week" type="number" class="w-2/3" required v-model="newBet.week" />
      </template>

      <template v-for="(leg, index) in newBet.legs" :key="index">
        <label :for="`new-team-${index}`" class="text-left">{{
          isMultiLegType(modalSelectedBetTypeValue) ? `Team ${index + 1}:` : 'Team:'
        }}</label>
        <div class="flex items-center gap-1">
          <TeamCombobox
            v-if="newBet.sport === 'NFL' && modalSelectedBetTypeValue !== 'future'"
            :id="`new-team-${index}`"
            class="w-2/3"
            required
            v-model="leg.team"
          />
          <Input
            v-else
            :id="`new-team-${index}`"
            type="text"
            class="w-2/3"
            required
            v-model="leg.team"
          />
          <button
            v-if="modalSelectedBetTypeValue === 'parlay' && newBet.legs.length > 2"
            type="button"
            aria-label="Remove leg"
            class="px-1 text-gray-400 hover:text-red-500"
            @click="removeParlayLeg(newBet, index)"
          >
            ✕
          </button>
        </div>

        <template v-if="modalSelectedBetTypeValue !== 'future'">
          <label :for="`new-opponent-${index}`" class="text-left">Opponent:</label>
          <TeamCombobox
            v-if="newBet.sport === 'NFL'"
            :id="`new-opponent-${index}`"
            class="w-2/3"
            v-model="leg.opponent"
          />
          <Input
            v-else
            :id="`new-opponent-${index}`"
            type="text"
            class="w-2/3"
            v-model="leg.opponent"
          />
        </template>

        <template
          v-if="modalSelectedBetTypeValue !== 'moneyline' && modalSelectedBetTypeValue !== 'future'"
        >
          <label :for="`new-line-${index}`" class="text-left">Line:</label>
          <Input
            :id="`new-line-${index}`"
            type="text"
            class="w-2/3"
            :required="modalSelectedBetTypeValue !== 'parlay'"
            v-model="leg.line"
          />
        </template>
      </template>

      <template v-if="modalSelectedBetTypeValue === 'parlay'">
        <span></span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          class="w-2/3"
          @click="addParlayLeg(newBet)"
          >+ Add Leg</Button
        >
      </template>

      <label for="betAmount" class="text-left">Bet Amount:</label>
      <Input
        id="betAmount"
        type="number"
        step="1"
        class="w-2/3"
        required
        v-model="newBet.betAmount"
      />

      <label for="odds" class="text-left">Odds:</label>
      <Input id="odds" type="text" class="w-2/3" required v-model="newBet.odds" />

      <label for="payout" class="text-left">Payout:</label>
      <Input id="payout" type="number" step="1" class="w-2/3" required v-model="newBet.betPayout" />

      <label for="note" class="text-left">Notes:</label>
      <Textarea id="note" class="w-full" v-model="newBet.notes" />
    </div>

    <!-- pb-2 keeps the reel's focus ring inside the scroll area's clip -->
    <div class="mt-3 flex justify-center pb-2">
      <ResultReel v-model="newBet.result" />
    </div>
    <p v-if="newBetError" class="mt-2 text-center text-sm text-red-500">
      {{ newBetError }}
    </p>
    <template #footer>
      <!-- two of Modify Bet's three columns plus one gap, so these buttons are
           the same width as Modify Bet's: 2 * (100% - 2 * 0.5rem) / 3 + 0.5rem -->
      <div class="mx-auto grid w-[calc((200%_-_0.5rem)/3)] grid-cols-2 gap-2">
        <Button
          v-if="isBatchMode"
          type="button"
          variant="secondary"
          class="w-full"
          @click="isBatchEditing = false"
          >Back</Button
        >
        <Button v-else type="button" variant="secondary" class="w-full" @click="closeNewBetModal"
          >Cancel</Button
        >
        <Button
          type="submit"
          class="w-full"
          :class="resultStyle(newBet.result).button"
          :disabled="isSavingBatchTicket"
          >Save</Button
        >
      </div>
    </template>
  </BetModal>
</template>
<script>
import axios from 'axios'
import { markRaw } from 'vue'

import { normalizeNflTeam } from '@/lib/teams'
import downscaleImage from '@/lib/image'
import { currentNflWeek } from '@/lib/nflWeeks'
import normalizeOdds from '@/lib/odds'
import BetModal from '@/components/BetModal.vue'
import BetTicket from '@/components/BetTicket.vue'
import ResultReel from '@/components/ResultReel.vue'
import TicketReview from '@/components/TicketReview.vue'
import resultStyle from '@/lib/results'
import TeamCombobox from '@/components/TeamCombobox.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  // DropdownMenuLabel,
  // DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const API_BASE =
  import.meta.env.VITE_API_BASE || 'https://playbook-api-399674c1bec2.herokuapp.com/api/v1'

// NFL seasons run into the next calendar year — January/February playoff
// bets still belong to the prior season
const now = new Date()
const CURRENT_SEASON = String(now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear())
const SEASON_OPTIONS = []
for (let year = 2023; year <= Number(CURRENT_SEASON); year += 1) {
  SEASON_OPTIONS.push(String(year))
}

const MULTI_LEG_BET_TYPES = ['parlay', '2-team-teaser', '3-team-teaser']
// Historical conventions the backend also allows: '' (futures),
// 'XXX' (opponent not tracked), 'BYE' (playoff-bye teaser legs)
const OPPONENT_PLACEHOLDERS = ['', 'xxx', 'bye']

const emptyLeg = () => ({ team: '', opponent: '', line: '' })
// Moneyline legs are stored with the line "ML" (parlays like ["ML", "-3.5"]).
// Tickets print it as "ML -175", "Moneyline", or "to win"; the parser is told
// to return "ML" but this keeps the stored convention if it drifts.
const isMoneylineLine = (line) => /^\s*(ML|moneyline|to win)\b/i.test(String(line ?? ''))
const normalizeLine = (line) => (isMoneylineLine(line) ? 'ML' : String(line ?? '').trim())

// Batch upload: how many screenshots are read at once, and which ticket
// statuses still need a decision (the rest are saved or skipped)
const PARSE_CONCURRENCY = 3
const UNRESOLVED_STATUSES = ['queued', 'parsing', 'ready', 'error']
let batchTicketId = 0
const sameEntries = (a, b) => {
  const left = Array.isArray(a) ? a : [a]
  const right = Array.isArray(b) ? b : [b]
  return (
    left.length === right.length &&
    left.every(
      (value, i) => String(value ?? '').toUpperCase() === String(right[i] ?? '').toUpperCase()
    )
  )
}

export default {
  components: {
    BetModal,
    BetTicket,
    ResultReel,
    TeamCombobox,
    TicketReview,
    Button,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    // DropdownMenuLabel,
    // DropdownMenuSeparator,
    DropdownMenuTrigger,
    Input,
    Textarea,
  },
  data() {
    return {
      isLoading: true,
      allBets: [],
      chartBets: [],
      cardCarousel: [],
      betTypeLabels: {
        spread: 'Spread',
        moneyline: 'Moneyline',
        'over-under': 'Over/Under',
        future: 'Future',
        parlay: 'Parlay',
        '2-team-teaser': '2 Team Teaser',
        '3-team-teaser': '3 Team Teaser',
      },
      record: '',
      allSports: [],
      allSeasons: [],
      selectedSport: '',
      selectedSeason: '',
      modalSelectedSport: '',
      modalSportOptions: ['NFL', 'NBA'],
      modalSelectedSeason: '',
      modalSeasonOptions: SEASON_OPTIONS,
      modalSelectedBetType: 'Spread',
      modalSelectedBetTypeValue: 'spread',
      resultFilterOptions: ['Pending', 'Win', 'Loss', 'Push', 'All'],
      selectedBetResult: 'Pending',
      newBet: {
        sport: '',
        season: '',
        betType: '',
        week: currentNflWeek(CURRENT_SEASON) ?? '',
        legs: [emptyLeg()],
        betAmount: '',
        odds: '',
        betPayout: '',
        notes: '',
        result: 'pending',
      },
      editBet: {},
      showNewBetModal: false,
      showEditBetModal: false,
      isEditingBet: false,
      isSavingResult: false,
      statsByType: [],
      allTimeStatsByType: [],
      isParsingTicket: false,
      isDraggingTicket: false,
      parseError: '',
      // Batch upload queue, one entry per screenshot:
      // { id, file, url, status, parsed, draft, error }
      batchItems: [],
      batchIndex: 0,
      // the ticket the New Bet form currently holds, so its edits can be kept
      batchFormItemId: null,
      isBatchEditing: false,
      isSavingBatchTicket: false,
      newBetError: '',
      editBetError: '',
      amountWon: 0,
      amountLost: 0,
      amountTotal: 0,
      chartData: [],
      chartOptions: {
        chart: {
          type: 'line',
          height: 200,
          background: '#000000',
          toolbar: {
            show: false,
          },
        },
        title: {
          text: 'Total Winnings',
          align: 'center',
          style: {
            color: '#FFFFFF',
          },
        },
        xaxis: {
          categories: Array.from({ length: 22 }, (_, i) => `Week ${i + 1}`),
          labels: {
            hideOverlappingLabels: true,
            // plain week numbers below Tailwind's sm breakpoint so they fit without tilting;
            // runs on every redraw, so it follows resizes and rotation
            formatter: (value) =>
              window.innerWidth < 640 ? String(value).replace(/^Week /, '') : value,
            style: {
              colors: '#FFFFFF',
            },
          },
          crosshairs: {
            show: false,
          },
        },
        yaxis: {
          labels: {
            style: {
              colors: '#FFFFFF',
            },
          },
        },
        stroke: {
          curve: 'straight',
        },
        grid: {
          borderColor: '#333333',
        },
        dataLabels: {
          enabled: false,
        },
        tooltip: {
          // removed { series } from the function signature... not sure if i'll need it in the future
          custom({ seriesIndex, dataPointIndex, w }) {
            const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex]
            return `<div class="custom-tooltip">
              <span class="week-header">Week ${data.weekNumber}</span>
              <span class="week-record">${data.weekRecord}</span>
              <div class="tooltip-row">
                <span>Week:</span>
                <span>$${data.weekWinnings}</span>
              </div>
              <div class="tooltip-row">
                <span>Total:</span>
                <span>$${data.totalWinnings}</span>
              </div>
            </div>`
          },
        },
        colors: ['#c089e8'],
      },
      chartSeries: [
        {
          name: 'Total Winnings',
          data: [],
        },
      ],
    }
  },
  computed: {
    statsByTypeRows() {
      return [
        { title: `${this.selectedSeason} By Bet Type`, stats: this.statsByType },
        { title: 'All Time By Bet Type', stats: this.allTimeStatsByType },
      ].filter((row) => row.stats.length)
    },
    // The saved bet behind the ticket, so it reflects edits once they're stored.
    // Falls back to the copy taken on open so a just-deleted bet's ticket can
    // fade out with the dialog instead of blanking.
    ticketBet() {
      return this.allBets.find((bet) => bet._id === this.editBet._id) || this.editBet
    },
    pendingBets() {
      return this.allBets.filter((bet) => bet.result === 'pending')
    },
    isBatchMode() {
      return this.batchItems.length > 0
    },
    batchItem() {
      return this.batchItems[this.batchIndex]
    },
    // The New Bet form in the stored shape, so it can be shown as a ticket
    newBetPreview() {
      const legs = this.newBet.legs || []
      return {
        ...this.newBet,
        team: legs.map((leg) => leg.team),
        opponent: legs.map((leg) => leg.opponent),
        line: legs.map((leg) => leg.line),
        odds: normalizeOdds(this.newBet.odds),
      }
    },
    // A saved bet that matches the ticket under review, to catch a screenshot
    // that was already entered
    batchDuplicate() {
      if (!this.isBatchMode || this.batchItem?.status !== 'ready') return null
      const bet = this.newBetPreview
      return this.allBets.find(
        (saved) =>
          saved.sport === bet.sport &&
          String(saved.season) === String(bet.season) &&
          String(saved.week ?? '') === String(bet.week ?? '') &&
          saved.betType === bet.betType &&
          Number(saved.betAmount) === Number(bet.betAmount) &&
          sameEntries(
            saved.team,
            bet.team.map((team) => normalizeNflTeam(team) || team)
          ) &&
          sameEntries(saved.line, bet.line)
      )
    },
    totalAtRisk() {
      return this.pendingBets.reduce((sum, bet) => sum + bet.betAmount, 0)
    },
    totalPotentialWinnings() {
      return this.pendingBets.reduce((sum, bet) => sum + bet.betPayout, 0)
    },
  },
  methods: {
    resultStyle,
    async deleteBet(id) {
      try {
        await axios.delete(`${API_BASE}/bets/${id}`)
        this.allBets = this.allBets.filter((bet) => bet._id !== id)
        this.filterAndUpdateBets()
        this.closeEditBetModal()
      } catch (error) {
        console.error('Error deleting bet: ', error)
      }
    },
    closeEditBetModal() {
      this.showEditBetModal = false
    },
    openEditBetModal(bet) {
      this.showEditBetModal = true
      this.isEditingBet = false
      this.editBetError = ''
      this.editBet = { ...bet, legs: this.betToLegs(bet) }
    },
    // Fresh form copy each time, so a cancelled edit leaves nothing behind
    startEditingBet() {
      this.editBet = { ...this.ticketBet, legs: this.betToLegs(this.ticketBet) }
      this.editBetError = ''
      this.isEditingBet = true
    },
    cancelEditingBet() {
      this.editBetError = ''
      this.isEditingBet = false
    },
    // Grading a bet from the ticket saves right away; there's no Save button there.
    // The API takes partial PATCHes, so only the result is sent.
    async updateTicketResult(result) {
      const bet = this.ticketBet
      if (bet.result === result || this.isSavingResult) return
      this.editBetError = ''
      this.isSavingResult = true
      try {
        const response = await axios.patch(`${API_BASE}/bets/${bet._id}`, { result })
        const betIndex = this.allBets.findIndex((saved) => saved._id === bet._id)
        if (betIndex !== -1) {
          this.allBets[betIndex] = response.data.bet
          this.filterAndUpdateBets()
        }
      } catch (error) {
        console.error('Error updating bet result: ', error)
        this.editBetError = error.response?.data?.msg || error.message
      } finally {
        this.isSavingResult = false
      }
    },
    handleResultClick(result) {
      this.selectedBetResult = result
      this.filterAndUpdateBets()
    },
    async submitEditBet(bet = this.editBet) {
      const betToSubmit = this.prepareBetForSubmit(bet)

      const response = await axios.patch(`${API_BASE}/bets/${bet._id}`, betToSubmit)
      // Find the index of the bet to update in allBets
      const betIndex = this.allBets.findIndex((saved) => saved._id === bet._id)

      if (betIndex !== -1) {
        // Update the bet in the allBets array
        this.allBets[betIndex] = response.data.bet

        this.filterAndUpdateBets()
      } else {
        console.warn('Edited bet not found in allBets array')
      }
    },
    async submitNewBet() {
      const betToSubmit = this.prepareBetForSubmit(this.newBet)

      const response = await axios.post(`${API_BASE}/bets/`, betToSubmit)
      this.allBets.push(response.data.bet)
      this.filterAndUpdateBets()
    },
    // Turns a form's legs back into the parallel team/opponent/line arrays the
    // API stores, normalizing NFL entries to canonical abbreviations. Throws
    // when an entry isn't a recognizable team (futures and NBA stay free text).
    prepareBetForSubmit(bet) {
      const betToSubmit = { ...bet }
      const legs = betToSubmit.legs || []
      delete betToSubmit.legs
      const validateTeams = betToSubmit.sport === 'NFL' && betToSubmit.betType !== 'future'
      const invalid = []

      betToSubmit.team = legs.map((leg) => {
        const raw = (leg.team || '').trim()
        if (!validateTeams) return raw
        const abbr = normalizeNflTeam(raw)
        if (!abbr) invalid.push(raw || '(blank team)')
        return abbr || raw
      })
      betToSubmit.opponent = legs.map((leg) => {
        const raw = (leg.opponent || '').trim()
        if (!validateTeams || OPPONENT_PLACEHOLDERS.includes(raw.toLowerCase())) return raw
        const abbr = normalizeNflTeam(raw)
        if (!abbr) invalid.push(raw)
        return abbr || raw
      })
      betToSubmit.line = legs.map((leg) => String(leg.line ?? '').trim())
      betToSubmit.odds = normalizeOdds(betToSubmit.odds)

      if (invalid.length) {
        throw new Error(`Not an NFL team: ${invalid.join(', ')}`)
      }
      return betToSubmit
    },
    resetNewBetForm() {
      const { week, sport, season, betType } = this.newBet
      const nextSeason = season || this.modalSelectedSeason
      this.newBet = {
        sport: sport || this.modalSelectedSport,
        season: nextSeason,
        betType: betType || this.modalSelectedBetTypeValue,
        // Default to the week the calendar says we're in, keeping whatever
        // was typed last for seasons without a schedule on file
        week: currentNflWeek(nextSeason) ?? week ?? null,
        legs: this.resizeLegs([], betType || this.modalSelectedBetTypeValue),
        betAmount: '',
        odds: '',
        betPayout: '',
        notes: '',
        result: 'pending',
      }
      this.newBetError = ''
      this.parseError = ''
    },
    handleSubmit() {
      if (this.isBatchMode) {
        this.approveBatchTicket()
        return
      }
      this.newBetError = ''
      this.submitNewBet()
        .then(() => {
          this.closeNewBetModal()
          this.resetNewBetForm()
        })
        .catch((error) => {
          console.error('Error submitting new bet: ', error)
          this.newBetError = error.response?.data?.msg || error.message
        })
    },
    handleEditSubmit() {
      this.editBetError = ''
      this.submitEditBet()
        .then(() => {
          // back to the ticket, now showing the saved changes
          this.isEditingBet = false
        })
        .catch((error) => {
          console.error('Error updating bet: ', error)
          this.editBetError = error.response?.data?.msg || error.message
        })
    },
    handleModalBetTypeClick(type) {
      Object.keys(this.betTypeLabels).forEach((key) => {
        if (this.betTypeLabels[key] === type) {
          this.modalSelectedBetTypeValue = key
          this.modalSelectedBetType = type
          this.newBet.betType = key
          this.newBet.legs = this.resizeLegs(this.newBet.legs, key)
        }
      })
    },
    handleEditBetTypeClick(key) {
      this.editBet.betType = key
      this.editBet.legs = this.resizeLegs(this.editBet.legs, key)
    },
    isMultiLegType(betType) {
      return MULTI_LEG_BET_TYPES.includes(betType)
    },
    // Teasers get exactly 2/3 legs, parlays at least 2, everything else 1.
    // Fields the new type doesn't render are cleared so hidden values can't
    // ride along into the payload.
    resizeLegs(legs, betType) {
      const teaserCounts = { '2-team-teaser': 2, '3-team-teaser': 3 }
      const target = betType === 'parlay' ? Math.max(legs.length, 2) : teaserCounts[betType] || 1
      const resized = legs.slice(0, target).map((leg) => ({
        team: leg.team,
        opponent: betType === 'future' ? '' : leg.opponent,
        line: betType === 'moneyline' || betType === 'future' ? '' : leg.line,
      }))
      while (resized.length < target) {
        resized.push(emptyLeg())
      }
      return resized
    },
    addParlayLeg(bet) {
      bet.legs.push(emptyLeg())
    },
    removeParlayLeg(bet, index) {
      if (bet.legs.length > 2) {
        bet.legs.splice(index, 1)
      }
    },
    // Stored parallel arrays -> one editable row per leg
    betToLegs(bet) {
      const teams = Array.isArray(bet.team) ? bet.team : [bet.team]
      const opponents = Array.isArray(bet.opponent) ? bet.opponent : [bet.opponent]
      const lines = Array.isArray(bet.line) ? bet.line : [bet.line]
      const count = Math.max(teams.length, opponents.length, lines.length, 1)
      return Array.from({ length: count }, (_, index) => ({
        team: teams[index] || '',
        opponent: opponents[index] || '',
        line: lines[index] || '',
      }))
    },
    handleModalSportClick(sport) {
      this.modalSelectedSport = sport
      this.newBet.sport = sport
    },
    handleModalSeasonClick(season) {
      this.modalSelectedSeason = season
      this.newBet.season = season
      const detectedWeek = currentNflWeek(season)
      if (detectedWeek) this.newBet.week = detectedWeek
    },
    openNewBetModal() {
      this.showNewBetModal = true
      this.newBetError = ''
      this.parseError = ''
    },
    closeNewBetModal() {
      if (this.isBatchMode) {
        const left = this.batchItems.filter((item) =>
          UNRESOLVED_STATUSES.includes(item.status)
        ).length
        if (
          left &&
          // eslint-disable-next-line no-alert
          !window.confirm(`Discard ${left} unsaved ${left === 1 ? 'ticket' : 'tickets'}?`)
        ) {
          return
        }
        // clear once the closing animation is done, so the dialog doesn't flip
        // to the empty form while it fades out
        const { batchItems } = this
        setTimeout(() => {
          if (this.batchItems === batchItems) this.endBatch()
        }, 200)
      }
      this.showNewBetModal = false
    },
    handleSportClick(sport) {
      this.selectedSport = sport
      this.filterAndUpdateBets()
    },
    handleSeasonClick(season) {
      this.selectedSeason = season
      this.filterAndUpdateBets()
    },
    filterAndUpdateBets() {
      let filteredBets = this.allBets
      // Filter by sport
      filteredBets = filteredBets.filter((bet) => bet.sport === this.selectedSport)
      // All-time by-type stats span every season of the selected sport
      this.allTimeStatsByType = this.calculateStatsByType(filteredBets)
      // Filter by season
      filteredBets = filteredBets.filter((bet) => bet.season === Number(this.selectedSeason))
      // By-type stats ignore the result filter — records need every result
      this.statsByType = this.calculateStatsByType(filteredBets)

      // Filter by result
      if (this.selectedBetResult !== 'All') {
        this.cardCarousel = filteredBets
          .filter((bet) => bet.result === this.selectedBetResult.toLowerCase())
          .sort((a, b) => new Date(b.datePlaced) - new Date(a.datePlaced))
      } else {
        this.cardCarousel = filteredBets.sort(
          (a, b) => new Date(b.datePlaced) - new Date(a.datePlaced)
        )
      }

      // Calculate stats for filtered bets
      const filteredStats = this.calculateStats(filteredBets)

      // Update component data with filtered stats
      this.record = filteredStats.record
      this.amountWon = filteredStats.amountWon
      this.amountLost = filteredStats.amountLost
      this.amountTotal = filteredStats.amountTotal

      // Prepare chart data for filtered bets
      this.prepareChartData(filteredBets)
    },
    getBetTypeLabel(betType) {
      return this.betTypeLabels[betType] || betType
    },
    // One screenshot fills in the form; several start the batch review
    handleTicketUpload(event) {
      const input = event.target
      const files = [...input.files]
      input.value = '' // allow re-selecting the same file
      if (files.length > 1) this.startBatch(files)
      else this.parseTicketFile(files[0])
    },
    handleTicketDrop(event) {
      this.isDraggingTicket = false
      if (this.isParsingTicket) return
      const files = [...event.dataTransfer.files].filter((f) => f.type.startsWith('image/'))
      if (!files.length) {
        this.parseError = 'Drop an image file of the ticket'
        return
      }
      if (files.length > 1) this.startBatch(files)
      else this.parseTicketFile(files[0])
    },
    startBatch(files) {
      const images = files.filter((file) => file.type.startsWith('image/'))
      if (!images.length) return
      this.endBatch()
      this.batchItems = images.map((file) => {
        batchTicketId += 1
        return {
          id: batchTicketId,
          file: markRaw(file),
          url: URL.createObjectURL(file),
          status: 'queued',
          parsed: null,
          draft: null,
          error: '',
        }
      })
      this.batchIndex = 0
      this.newBetError = ''
      this.parseError = ''
      this.showNewBetModal = true
      this.pumpBatchQueue()
    },
    endBatch() {
      this.batchItems.forEach((item) => URL.revokeObjectURL(item.url))
      this.batchItems = []
      this.batchIndex = 0
      this.batchFormItemId = null
      this.isBatchEditing = false
      this.resetNewBetForm()
    },
    // Starts reading queued screenshots, a few at a time
    pumpBatchQueue() {
      const reading = this.batchItems.filter((item) => item.status === 'parsing').length
      this.batchItems
        .filter((item) => item.status === 'queued')
        .slice(0, Math.max(0, PARSE_CONCURRENCY - reading))
        .forEach((item) => this.parseBatchTicket(item.id))
    },
    async parseBatchTicket(id) {
      // the reactive entry, so status changes show up in the review; looked up
      // again after the request since the batch may be closed or replaced by then
      const entry = () => this.batchItems.find((item) => item.id === id)
      const { file } = entry()
      entry().status = 'parsing'
      let update
      try {
        const blob = await downscaleImage(file)
        const formData = new FormData()
        formData.append('image', blob, 'ticket.jpg')
        const response = await axios.post(`${API_BASE}/bets/parse-ticket`, formData)
        update = { status: 'ready', parsed: response.data.parsed }
      } catch (error) {
        console.error('Error parsing ticket: ', error)
        const message =
          error.response?.status === 429
            ? 'Too many tickets read in a short time. Wait a few minutes and retry, or enter it manually.'
            : error.response?.data?.msg || 'Could not read the ticket. Retry, or enter it manually.'
        update = { status: 'error', error: message }
      }
      const item = entry()
      if (!item) return
      Object.assign(item, update)
      if (this.batchItem?.id === id && this.batchFormItemId !== id) {
        this.loadBatchTicketIntoForm(item)
      } else if (this.batchFormItemId != null) {
        // this ticket's games may fill opponents on the one being reviewed
        this.fillKnownOpponents()
      }
      this.pumpBatchQueue()
    },
    // Puts a ticket in the New Bet form: the edits made to it earlier if any,
    // otherwise what was read off the screenshot (a blank form if it failed)
    loadBatchTicketIntoForm(item) {
      this.newBetError = ''
      if (item.status !== 'ready' && item.status !== 'error') {
        this.batchFormItemId = null
        return
      }
      if (item.draft) {
        this.restoreNewBet(item.draft)
      } else {
        this.resetNewBetForm()
        if (item.parsed) this.applyParsedBet(item.parsed)
      }
      this.batchFormItemId = item.id
    },
    restoreNewBet(draft) {
      this.newBet = JSON.parse(JSON.stringify(draft))
      this.modalSelectedSport = draft.sport
      this.modalSelectedSeason = draft.season
      this.modalSelectedBetTypeValue = draft.betType
      this.modalSelectedBetType = this.getBetTypeLabel(draft.betType)
    },
    // Switches tickets, keeping any edits made to the one being left
    showBatchTicket(index) {
      const current = this.batchItem
      if (
        current &&
        this.batchFormItemId === current.id &&
        UNRESOLVED_STATUSES.includes(current.status)
      ) {
        current.draft = JSON.parse(JSON.stringify(this.newBet))
      }
      this.batchIndex = index
      this.isBatchEditing = false
      this.loadBatchTicketIntoForm(this.batchItems[index])
    },
    selectBatchTicket(index) {
      const item = this.batchItems[index]
      if (!item || item.status === 'saved') return
      // a skipped ticket comes back into the queue when tapped
      if (item.status === 'skipped') item.status = item.parsed ? 'ready' : 'error'
      this.showBatchTicket(index)
    },
    // Moves to the next ticket that still needs a decision; when none are left
    // the review shows its summary
    nextBatchTicket() {
      const count = this.batchItems.length
      for (let step = 1; step <= count; step += 1) {
        const index = (this.batchIndex + step) % count
        if (UNRESOLVED_STATUSES.includes(this.batchItems[index].status)) {
          this.showBatchTicket(index)
          return
        }
      }
      this.isBatchEditing = false
      this.batchFormItemId = null
    },
    async approveBatchTicket() {
      const item = this.batchItem
      if (!item || this.isSavingBatchTicket) return
      this.newBetError = ''
      this.isSavingBatchTicket = true
      try {
        await this.submitNewBet()
        item.status = 'saved'
        item.draft = null
        this.nextBatchTicket()
      } catch (error) {
        console.error('Error submitting new bet: ', error)
        this.newBetError = error.response?.data?.msg || error.message
        // a ticket that won't save needs fixing, so open it in the form
        this.isBatchEditing = true
      } finally {
        this.isSavingBatchTicket = false
      }
    },
    skipBatchTicket() {
      const item = this.batchItem
      if (!item || this.isSavingBatchTicket) return
      if (this.batchFormItemId === item.id) item.draft = JSON.parse(JSON.stringify(this.newBet))
      item.status = 'skipped'
      this.batchFormItemId = null
      this.nextBatchTicket()
    },
    retryBatchTicket() {
      const item = this.batchItem
      if (!item) return
      Object.assign(item, { status: 'queued', error: '', draft: null, parsed: null })
      this.batchFormItemId = null
      this.pumpBatchQueue()
    },
    async parseTicketFile(file) {
      if (!file) return
      this.isParsingTicket = true
      this.parseError = ''
      try {
        const blob = await downscaleImage(file)
        const formData = new FormData()
        formData.append('image', blob, 'ticket.jpg')
        const response = await axios.post(`${API_BASE}/bets/parse-ticket`, formData)
        this.applyParsedBet(response.data.parsed)
      } catch (error) {
        console.error('Error parsing ticket: ', error)
        this.parseError =
          error.response?.data?.msg || 'Could not read the ticket, fill the bet in manually'
      } finally {
        this.isParsingTicket = false
      }
    },
    // Pre-fills the New Bet form from parsed ticket fields. The form is the
    // confirmation step — nothing is saved until Save Bet.
    applyParsedBet(parsed) {
      if (parsed.sport) this.handleModalSportClick(parsed.sport)
      if (parsed.season) this.handleModalSeasonClick(String(parsed.season))
      if (parsed.betType) this.handleModalBetTypeClick(this.getBetTypeLabel(parsed.betType))
      if (parsed.week != null) this.newBet.week = parsed.week

      const legCount = Math.max(
        parsed.team?.length || 0,
        parsed.opponent?.length || 0,
        parsed.line?.length || 0
      )
      if (legCount > 0) {
        const parsedLegs = Array.from({ length: legCount }, (_, index) => ({
          team: parsed.team?.[index] || '',
          opponent: parsed.opponent?.[index] || '',
          line: normalizeLine(parsed.line?.[index]),
        }))
        this.newBet.legs = this.resizeLegs(parsedLegs, this.modalSelectedBetTypeValue)
      }

      if (parsed.odds) this.newBet.odds = normalizeOdds(parsed.odds)
      if (parsed.betAmount != null) this.newBet.betAmount = parsed.betAmount
      if (parsed.betPayout != null) this.newBet.betPayout = parsed.betPayout
      if (parsed.notes) this.newBet.notes = parsed.notes
      this.fillKnownOpponents()
    },
    // team -> opponent for the NFL games already known in one week, from saved
    // bets and the batch's tickets (with their edits, if any). A team plays
    // once a week, so any bet on a game gives both sides their opponent.
    knownOpponents(season, week) {
      const opponents = new Map()
      const addMatchups = (bet) => {
        if (
          bet?.sport !== 'NFL' ||
          String(bet.season) !== String(season) ||
          String(bet.week) !== String(week)
        ) {
          return
        }
        const teams = bet.legs ? bet.legs.map((leg) => leg.team) : [].concat(bet.team)
        const rivals = bet.legs ? bet.legs.map((leg) => leg.opponent) : [].concat(bet.opponent)
        teams.forEach((raw, index) => {
          const team = normalizeNflTeam(raw)
          const opponent = normalizeNflTeam(rivals[index])
          if (team && opponent) {
            opponents.set(team, opponent)
            opponents.set(opponent, team)
          }
        })
      }
      this.allBets.forEach(addMatchups)
      this.batchItems.forEach((item) => addMatchups(item.draft || item.parsed))
      return opponents
    },
    // Fills the New Bet form's blank opponents from games already known that
    // week. Backs up the backend's ESPN schedule lookup, which leaves them
    // blank when ESPN can't be reached.
    fillKnownOpponents() {
      const { sport, season, week, betType, legs } = this.newBet
      if (sport !== 'NFL' || betType === 'future' || !week) return
      const known = this.knownOpponents(season, week)
      const fillable = (leg) => !leg.opponent && known.has(normalizeNflTeam(leg.team))
      if (!legs.some(fillable)) return
      this.newBet.legs = legs.map((leg) =>
        fillable(leg) ? { ...leg, opponent: known.get(normalizeNflTeam(leg.team)) } : leg
      )
    },
    // Bucket for the by-type stats. Some older bets were saved as "spread" even
    // though every leg is a moneyline; count those as Moneyline (one leg) or
    // Parlay (several legs) so they don't skew the Spread record.
    statsBetType(bet) {
      const lines = Array.isArray(bet.line) ? bet.line : [bet.line]
      const teams = Array.isArray(bet.team) ? bet.team : [bet.team]
      const allMoneyline = lines.length > 0 && lines.every(isMoneylineLine)
      if (bet.betType === 'spread' && allMoneyline) {
        return teams.length > 1 ? 'parlay' : 'moneyline'
      }
      return bet.betType
    },
    calculateStatsByType(bets) {
      const groups = {}
      bets.forEach((bet) => {
        const betType = this.statsBetType(bet)
        if (!groups[betType]) {
          groups[betType] = { wins: 0, losses: 0, pushes: 0, pending: 0, net: 0, total: 0 }
        }
        const group = groups[betType]
        group.total += 1
        if (bet.result === 'win') {
          group.wins += 1
          group.net += bet.betPayout || 0
        } else if (bet.result === 'loss') {
          group.losses += 1
          group.net -= bet.betAmount || 0
        } else if (bet.result === 'push') {
          group.pushes += 1
        } else if (bet.result === 'pending') {
          group.pending += 1
        }
      })
      return Object.entries(groups)
        .map(([betType, group]) => ({
          betType,
          label: this.getBetTypeLabel(betType),
          record: `${group.wins}-${group.losses}-${group.pushes}`,
          ...group,
        }))
        .sort((a, b) => b.total - a.total)
    },
    prepareChartData(bets) {
      // Find the maximum week number from the bets
      const maxWeek = Math.max(...bets.map((bet) => bet.week), 0)

      // Create an array of weeks including week 0
      const weeks = Array.from({ length: maxWeek + 1 }, (_, i) => i)

      const weeklyData = weeks.map((week) => ({
        week,
        wins: 0,
        losses: 0,
        pushes: 0,
        weekWinnings: 0,
      }))

      bets.forEach((bet) => {
        const weekIndex = bet.week
        if (bet.result === 'win') {
          weeklyData[weekIndex].wins += 1
          weeklyData[weekIndex].weekWinnings += bet.betPayout
        } else if (bet.result === 'loss') {
          weeklyData[weekIndex].losses += 1
          weeklyData[weekIndex].weekWinnings -= bet.betAmount
        } else if (bet.result === 'push') {
          weeklyData[weekIndex].pushes += 1
        }
      })

      // Running total in week order, not bet order — a bet entered late for
      // an earlier week has to shift every later week's total too
      let cumulativeWinnings = 0
      this.chartSeries[0].data = weeklyData.map((item) => {
        cumulativeWinnings += item.weekWinnings
        return {
          x: `Week ${item.week}`,
          y: cumulativeWinnings,
          weekNumber: item.week,
          weekRecord: `${item.wins}-${item.losses}-${item.pushes}`,
          weekWinnings: item.weekWinnings,
          totalWinnings: cumulativeWinnings,
        }
      })

      // Update chart options to show all weeks including week 0
      this.chartOptions.xaxis.categories = weeks.map((week) => `Week ${week}`)
    },
    calculateStats(bets) {
      const wins = bets.filter((bet) => bet.result === 'win').length
      const amountWon = bets.reduce((sum, bet) => {
        return bet.result === 'win' ? sum + bet.betPayout : sum
      }, 0)

      const losses = bets.filter((bet) => bet.result === 'loss').length
      const amountLost = bets.reduce((sum, bet) => {
        return bet.result === 'loss' ? sum + bet.betAmount : sum
      }, 0)

      const amountTotal = amountWon - amountLost
      const pushes = bets.filter((bet) => bet.result === 'push').length
      const record = `${wins}-${losses}-${pushes}`

      // Count the number of bets for each sport
      const sportCounts = bets.reduce((acc, bet) => {
        acc[bet.sport] = (acc[bet.sport] || 0) + 1
        return acc
      }, {})

      // Create an array of unique sports, sorted by frequency
      const allSports = [
        ...Object.keys(sportCounts).sort((a, b) => sportCounts[b] - sportCounts[a]),
      ]

      const seasonCounts = bets.reduce((acc, bet) => {
        acc[bet.season] = (acc[bet.season] || 0) + 1
        return acc
      }, {})
      // Create an array of unique seasons, sorted by most recent season first
      // Always include the current season even if no bets exist yet
      const seasonsFromBets = Object.keys(seasonCounts)
      if (!seasonsFromBets.includes(CURRENT_SEASON)) {
        seasonsFromBets.push(CURRENT_SEASON)
      }
      const allSeasons = [...seasonsFromBets.sort((a, b) => b.localeCompare(a))]

      return {
        wins,
        losses,
        pushes,
        record,
        allSports,
        allSeasons,
        amountWon,
        amountLost,
        amountTotal,
      }
    },
    async getAllBets() {
      try {
        const response = await axios.get(`${API_BASE}/bets/`)
        this.allBets = response.data.bets

        // Calculate initial stats for all bets
        const initialStats = this.calculateStats(
          this.allBets.filter((bet) => bet.result !== 'pending')
        )
        // Dropdown lists must cover every bet, including pending ones
        const allBetStats = this.calculateStats(this.allBets)

        // Update component data with initial stats
        this.record = initialStats.record
        this.allSports = allBetStats.allSports
        this.allSeasons = allBetStats.allSeasons
        this.amountWon = initialStats.amountWon
        this.amountLost = initialStats.amountLost
        this.amountTotal = initialStats.amountTotal

        // Set initial selections
        this.selectedSport = this.allSports[0] || 'NFL'
        this.selectedSeason = this.allSeasons[0] || CURRENT_SEASON
        this.modalSelectedSport = 'NFL'
        this.modalSelectedSeason = CURRENT_SEASON
        this.newBet.sport = 'NFL'
        this.newBet.season = CURRENT_SEASON
        this.newBet.betType = 'spread'

        // Prepare initial chart data
        this.filterAndUpdateBets()

        // Add pending bets to cardCarousel and sort by most recent
        this.cardCarousel = this.allBets
          .filter((bet) => bet.result === 'pending')
          .sort((a, b) => new Date(b.datePlaced) - new Date(a.datePlaced))
      } catch (error) {
        console.error('Error fetching bets:', error)
      } finally {
        this.isLoading = false
      }
    },
    login() {
      axios
        .post(`${API_BASE}/auth/login/`, {
          email: 'brad.bb.bell@gmail.com',
          password: 'passwordbb',
        })
        .then((response) => {
          this.username = response.data.username
          const { token } = response.data
          localStorage.setItem('token', token)
          if (token) {
            axios.defaults.headers.common.Authorization = `Bearer ${token}`
          }
        })
    },
    logout() {
      localStorage.removeItem('token')
      axios.defaults.headers.common.Authorization = ''
    },
  },
  mounted() {
    this.login()
    this.getAllBets()
  },
}
</script>
<style>
.custom-tooltip {
  background: #f3f3f3;
  padding: 10px;
  border-radius: 5px;
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
}
.week-header {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
}
.week-record {
  display: block;
  margin-bottom: 2px;
}
.tooltip-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
