<template>
  <v-app>
    <v-app-bar app color="primary" dark>
      <div style="padding-left: 24px; padding-right: 24px; width: 100%; display: flex; align-items: center;">
        <v-toolbar-title>SoccerStat</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn to="/">Лиги</v-btn>
        <v-btn to="/teams" class="ml-2">Команды</v-btn>
      </div>
    </v-app-bar>

    <v-main style="padding-top: 80px; padding-left: 24px; padding-right: 24px;">
      <v-container fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
</style>