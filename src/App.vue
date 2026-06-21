<template>
  <v-app>
    <v-app-bar app color="primary" dark>
      <v-toolbar-title>SoccerStat</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn to="/">Лиги</v-btn>
      <v-btn to="/teams" class="ml-2">Команды</v-btn>
    </v-app-bar>

    <v-main>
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