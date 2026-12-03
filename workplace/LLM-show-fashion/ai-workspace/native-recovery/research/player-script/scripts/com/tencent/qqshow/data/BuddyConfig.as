package com.tencent.qqshow.data
{
   public class BuddyConfig extends GroupConfig
   {
      
      private var _buddyLevel:uint = 0;
      
      private var _buddyAllowScale:Boolean = false;
      
      private var _openEffect:Boolean = false;
      
      private var _realfacialBlendMode:Boolean = false;
      
      public function BuddyConfig(param1:Function, param2:uint, param3:Boolean = false, param4:Boolean = false, param5:Boolean = false)
      {
         super(param1);
         this._buddyLevel = param2;
         this._buddyAllowScale = param3;
         this._openEffect = param4;
         this._realfacialBlendMode = param5;
      }
      
      public function get buddyLevel() : uint
      {
         return this._buddyLevel;
      }
      
      public function get buddyAllowScale() : Boolean
      {
         return this._buddyAllowScale;
      }
      
      public function get openEffect() : Boolean
      {
         return this._openEffect;
      }
      
      public function get realfacialBlendMode() : Boolean
      {
         return this._realfacialBlendMode;
      }
   }
}

