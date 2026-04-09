import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-unauthorized',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="min-h-screen flex items-center justify-center bg-[#0f172a] overflow-hidden relative px-4">
      <!-- Animated Background Blobs -->
      <div class="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div class="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div class="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div class="max-w-xl w-full relative">
        <div class="backdrop-blur-xl bg-white/10 p-8 md:p-12 rounded-[2.5rem] border border-white/20 shadow-2xl text-center">
          <div class="relative mb-10 inline-block">
            <div class="absolute inset-0 bg-red-500 blur-2xl opacity-40 rounded-full animate-pulse"></div>
            <div class="relative w-24 h-24 bg-gradient-to-tr from-red-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg transform rotate-12 transition-transform hover:rotate-0 duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m0 0v2m0-2h2m-2 0H10m11 3a9 9 0 11-18 0 9 9 0 0118 0zM12 9v2m0 0h.01" />
              </svg>
            </div>
          </div>

          <h1 class="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
            Restricted <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-400">Access</span>
          </h1>
          
          <p class="text-slate-300 text-lg mb-10 leading-relaxed font-medium">
            It seems you've reached a restricted area. This digital workspace is guarded by our security protocols because your current account lacks the necessary permissions.
          </p>

          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <a routerLink="/laundry/dashboard" 
               class="group relative px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-xl">
              <div class="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span class="relative flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                Return Home
              </span>
            </a>
            
            <button class="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl backdrop-blur-md transition-all hover:bg-white/10 active:scale-95 flex items-center justify-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
              </svg>
              Contact Support
            </button>
          </div>
        </div>

        <div class="mt-8 text-center text-slate-500 text-sm font-medium animate-pulse">
          Security Identifier: ERR_ACCESS_DENIED_L403
        </div>
      </div>
    </div>

    <style>
      @keyframes blob {
        0% { transform: translate(0px, 0px) scale(1); }
        33% { transform: translate(30px, -50px) scale(1.1); }
        66% { transform: translate(-20px, 20px) scale(0.9); }
        100% { transform: translate(0px, 0px) scale(1); }
      }
      .animate-blob {
        animation: blob 7s infinite;
      }
      .animation-delay-2000 {
        animation-delay: 2s;
      }
      .animation-delay-4000 {
        animation-delay: 4s;
      }
    </style>
  `
})
export class UnauthorizedPage { }
